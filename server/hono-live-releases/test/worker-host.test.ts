import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { createTestHarness, type TestHarness } from 'wrangler';
import { brokenReleases, files, startOrigin } from './origin.ts';

const CHECK_MS = '50';

let origin: Awaited<ReturnType<typeof startOrigin>>;
let server: TestHarness;
beforeEach(async () => {
  origin = await startOrigin();
  server = createTestHarness({
    workers: [
      {
        configPath: './wrangler.jsonc',
        vars: { RELEASE_URL: origin.url, ALLOWED_RELEASE_HOSTS: '127.0.0.1', CHECK_MS },
      },
    ],
  });
  await server.listen();
});
afterEach(async () => {
  await server.close();
  origin.close();
});

const get = async (path = '/') => (await server.fetch(path)).text();
const status = async () => JSON.parse(await get('/_host')) as { release: string; lastError: string | null };

/** A request starts each check, so send requests until the host reaches the expected state. */
async function waitFor(isReady: (state: Awaited<ReturnType<typeof status>>) => boolean) {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (isReady(await status())) return;
    await new Promise(resolve => setTimeout(resolve, 25));
  }
  assert.fail(`The host did not reach the expected state: ${JSON.stringify(await status())}`);
}

test('loads a new release and rolls back without a new deployment', async () => {
  assert.equal((await server.fetch('/')).status, 503);
  for (const [id, text] of [['1', 'one'], ['2', 'two'], ['1', 'one']] as const) {
    origin.publish(id, files(text));
    await waitFor(({ release }) => release === id);
    const response = await server.fetch('/');
    assert.equal(response.headers.get('x-text'), text);
    assert.equal(await response.text(), text);
  }
});

test('keeps the current release when the new one is broken', async () => {
  origin.publish('1', files('one'));
  await waitFor(({ release }) => release === '1');
  for (const [error, publish] of brokenReleases) {
    publish(origin);
    await waitFor(({ lastError }) => error.test(lastError ?? ''));
    assert.equal(await get(), 'one');
  }
  origin.publish('2', files('two'));
  await waitFor(({ release }) => release === '2');
  assert.equal(await get(), 'two');
});

test('serves the current release when the source is not available', async () => {
  origin.publish('1', files('one'));
  await waitFor(({ release }) => release === '1');
  origin.close();
  await waitFor(({ lastError }) => lastError !== null);
  assert.equal(await get(), 'one');
});

test('blocks the network access of a release', async () => {
  origin.publish('1', files('one'));
  await waitFor(({ release }) => release === '1');
  assert.equal(await get(`/?fetch=${origin.url}/release.json`), 'blocked');
});
