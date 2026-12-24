import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { setFlagsFromString } from 'node:v8';
import { runInNewContext } from 'node:vm';
import { canClearCache, NodeReleases } from '../hosts/node-releases.ts';
import { ReleaseSource } from '../hosts/source.ts';
import { brokenReleases, files, startOrigin } from './origin.ts';

let origin: Awaited<ReturnType<typeof startOrigin>>;
let releases: NodeReleases;
beforeEach(async () => {
  origin = await startOrigin();
  releases = new NodeReleases(new ReleaseSource(origin.url, '127.0.0.1'));
});
afterEach(() => origin.close());

const get = async (path = '/') => (await releases.fetch(new Request(`http://host${path}`))).text();

test('loads a new release and rolls back without a restart', async () => {
  assert.equal((await releases.fetch(new Request('http://host/'))).status, 503);
  for (const [id, text] of [['1', 'one'], ['2', 'two'], ['1', 'one']] as const) {
    origin.publish(id, files(text));
    assert.equal(await releases.refresh(), true);
    assert.equal(await releases.refresh(), false);
    const response = await releases.fetch(new Request('http://host/'));
    assert.equal(response.headers.get('x-text'), text);
    assert.equal(await response.text(), text);
  }
  assert.equal(releases.loaded, 3);
  assert.equal(releases.cleared, canClearCache ? 2 : 0);
});

test('keeps the current release when the new one is broken', async () => {
  origin.publish('1', files('one'));
  await releases.refresh();
  for (const [error, publish] of brokenReleases) {
    publish(origin);
    await assert.rejects(releases.refresh(), error);
    assert.equal(await get(), 'one');
  }
  origin.publish('2', files('two'));
  await releases.refresh();
  assert.equal(await get(), 'two');
});

test('keeps a replaced release until its response body ends', async () => {
  Object.assign(globalThis, { gate: Promise.withResolvers<void>() });
  const { gate } = globalThis as unknown as { gate: PromiseWithResolvers<void> };
  // The body imports its second file after the new release is live.
  origin.publish('1', {
    'index.mjs': `export default { fetch: request => new Response(new URL(request.url).pathname === '/stream'
      ? new ReadableStream({ async pull(body) {
          await gate.promise;
          body.enqueue(new TextEncoder().encode((await import('./text.mjs')).text));
          body.close();
        } }) : 'ok') };`,
    'text.mjs': `export const text = 'one';`,
  });
  await releases.refresh();
  const finished = await releases.fetch(new Request('http://host/stream'));
  const cancelled = await releases.fetch(new Request('http://host/stream'));

  origin.publish('2', files('two'));
  await releases.refresh();
  assert.equal(await get(), 'two');
  assert.equal(releases.cleared, 0);
  gate.resolve();
  assert.equal(await finished.text(), 'one');
  assert.equal(releases.cleared, 0);
  await cancelled.body!.cancel();
  assert.equal(releases.cleared, canClearCache ? 1 : 0);
});

test('frees the memory of old releases', { skip: !canClearCache }, async () => {
  setFlagsFromString('--expose_gc');
  const gc: () => void = runInNewContext('gc');
  const collectGarbage = async () => {
    // V8 needs several passes before it frees a module.
    for (let pass = 0; pass < 6; pass++) {
      gc();
      await new Promise(resolve => setTimeout(resolve, 5));
    }
  };
  const collected: string[] = [];
  const registry = new FinalizationRegistry<string>(id => collected.push(id));
  Object.assign(globalThis, { register: (value: object, id: string) => registry.register(value, id) });
  for (const id of ['1', '2', '3']) {
    origin.publish(id, {
      ...files(id, `register(import.meta, '${id} entry');`),
      'text.mjs': `register(import.meta, '${id} text'); export const text = '${id}';`,
    });
    await releases.refresh();
    assert.equal(await get(), id);
  }
  await collectGarbage();
  assert.deepEqual(collected.sort(), ['1 entry', '1 text', '2 entry', '2 text']);
});

test('refuses hosts that are not allowed', () => {
  for (const url of ['https://example.com', 'https://evilzephyrcloud.app', 'http://a.zephyrcloud.app']) {
    assert.throws(() => new ReleaseSource(url, 'zephyrcloud.app'), /Cannot load code from/);
  }
  assert.doesNotThrow(() => new ReleaseSource('https://a.zephyrcloud.app', 'zephyrcloud.app'));
});
