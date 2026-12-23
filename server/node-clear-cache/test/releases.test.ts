import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { canClearCache, Releases } from '../server/releases.ts';
import { collectGarbage } from './gc.ts';
import { startOrigin } from './origin.ts';

let origin: Awaited<ReturnType<typeof startOrigin>>;
beforeEach(async () => void (origin = await startOrigin()));
afterEach(() => origin.close());

const create = (options = {}) => new Releases({ url: origin.url, allowedHosts: ['127.0.0.1'], ...options });
const render = (releases: Releases) => releases.use(release => release.render());

/** An entry that imports its text from a second file when the first request arrives. */
const files = (text: string, extra = '') => ({
  'index.mjs': `export const render = async () => (await import('./text.mjs')).text; ${extra}`,
  'text.mjs': `export const text = '${text}';`,
});

test('loads a new release and rolls back without a restart', async () => {
  const releases = create();
  origin.publish('1', files('one'));
  assert.equal(await releases.refresh(), true);
  assert.equal(await releases.refresh(), false);
  assert.equal(await render(releases), 'one');

  origin.publish('2', files('two'));
  assert.equal(await releases.refresh(), true);
  assert.equal(await render(releases), 'two');

  origin.publish('1', files('one'));
  assert.equal(await releases.refresh(), true);
  assert.equal(await render(releases), 'one');
  assert.equal(releases.loaded, 3);
});

test('finishes an active request on its own release', async () => {
  const releases = create();
  origin.publish('1', files('one'));
  await releases.refresh();

  let resume = () => {};
  const paused = new Promise<void>(resolve => void (resume = resolve));
  const oldRequest = releases.use(async release => {
    await paused;
    // The old release imports its second file after the new release is live.
    return release.render();
  });

  origin.publish('2', files('two'));
  await releases.refresh();
  assert.equal(await render(releases), 'two');
  assert.equal(releases.cleared, 0);
  resume();
  assert.equal(await oldRequest, 'one');
  assert.equal(releases.cleared, canClearCache ? 1 : 0);
});

test('keeps the current release when the new one is broken', async () => {
  const releases = create();
  origin.publish('1', files('one'));
  await releases.refresh();

  origin.publish('2', files('two'), manifest => void (manifest.files['text.mjs'] = 'wrong'));
  await assert.rejects(releases.refresh(), /does not match its hash/);
  origin.publish('3', files('three'), manifest => void (manifest.files['missing.mjs'] = 'x'));
  await assert.rejects(releases.refresh(), /HTTP 404/);
  origin.publish('4', files('four', 'throw new Error("broken release")'));
  await assert.rejects(releases.refresh(), /broken release/);
  origin.publish('5', files('five'), manifest => void (manifest.files['../outside.mjs'] = 'x'));
  await assert.rejects(releases.refresh(), /not valid/);
  assert.equal(await render(releases), 'one');

  origin.publish('6', files('six'));
  await releases.refresh();
  assert.equal(await render(releases), 'six');
});

test('refuses hosts that are not allowed', () => {
  const allowedHosts = ['zephyrcloud.app'];
  for (const url of ['https://example.com', 'https://evilzephyrcloud.app', 'http://a.zephyrcloud.app']) {
    assert.throws(() => new Releases({ url, allowedHosts }), /Cannot load code from/);
  }
  assert.doesNotThrow(() => new Releases({ url: 'https://a.zephyrcloud.app', allowedHosts }));
});

test('calls dispose() one time, after the last request', async () => {
  const releases = create();
  const disposed: string[] = [];
  Object.assign(globalThis, { disposed });
  origin.publish('1', files('one', `export const dispose = () => disposed.push('one');`));
  await releases.refresh();
  origin.publish('2', files('two'));
  await releases.use(async () => {
    await releases.refresh();
    assert.deepEqual(disposed, []);
  });
  assert.deepEqual(disposed, ['one']);
});

for (const clear of [true, false]) {
  test(`${clear ? 'frees' : 'keeps'} old releases with clear: ${clear}`, { skip: !canClearCache }, async () => {
    const releases = create({ clear });
    const old: WeakRef<object>[] = [];
    for (let id = 1; id <= 5; id++) {
      origin.publish(String(id), files(`release ${id}`));
      await releases.refresh();
      await releases.use(async release => {
        await release.render();
        old.push(new WeakRef(release.render));
      });
    }
    await collectGarbage();
    const inMemory = old.filter(ref => ref.deref()).length;
    assert.equal(inMemory, clear ? 1 : 5);
  });
}
