import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';
import { resolveSelector } from './zephyr-resolver.ts';

const TOKEN = 'secret-test-token';
const APP = 'product.project.org';

/** Zephyr with one private app. Records each request. */
function mockZephyr() {
  const requests: { origin: string; authorization: string | null; redirect?: string }[] = [];
  mock.method(globalThis, 'fetch', async (url: URL, init: RequestInit) => {
    const authorization = new Headers(init.headers).get('authorization');
    requests.push({ origin: url.origin, authorization, redirect: init.redirect });
    return authorization === `Bearer ${TOKEN}`
      ? Response.json(
          { value: { default_url: 'https://build-ze.zephyrcloud.app/index.html' } },
          { headers: { 'cache-control': 'private, no-store' } }
        )
      : Response.json({ description: '{"code":"NOT_FOUND_APPLICATION"}' }, { status: 404 });
  });
  return requests;
}

afterEach(() => mock.restoreAll());

test('sends the token to the Zephyr API and does not follow redirects', async () => {
  const requests = mockZephyr();
  const result = await resolveSelector(APP, 'production', { token: TOKEN });
  assert.deepEqual(result, { origin: 'https://build-ze.zephyrcloud.app', isPrivate: true });
  assert.deepEqual(requests, [
    { origin: 'https://api.zephyr-cloud.io', authorization: `Bearer ${TOKEN}`, redirect: 'manual' },
  ]);
});

test('explains a 404 without a token', async () => {
  const requests = mockZephyr();
  await assert.rejects(resolveSelector(APP, 'production'), /If it is private, set ZEPHYR_API_TOKEN/);
  assert.equal(requests[0].authorization, null);
});

test('explains a 404 with a token, and does not show the token', async () => {
  mockZephyr();
  await assert.rejects(resolveSelector(APP, 'production', { token: 'other-token' }), (error: Error) => {
    assert.match(error.message, /cannot read this app/);
    assert.doesNotMatch(error.message, /other-token/);
    return true;
  });
});

test('does not send the token to another API host', async () => {
  const requests = mockZephyr();
  await assert.rejects(resolveSelector(APP, 'production', { token: TOKEN, api: 'https://api.example.com' }));
  assert.equal(requests[0].authorization, null);
});

test('does not show a token with a line break', async () => {
  const requests = mockZephyr();
  await assert.rejects(resolveSelector(APP, 'production', { token: `${TOKEN}\nmore` }), (error: Error) => {
    assert.match(error.message, /ZEPHYR_API_TOKEN contains/);
    assert.doesNotMatch(`${error.stack} ${error.cause}`, new RegExp(TOKEN));
    return true;
  });
  assert.equal(requests.length, 0);
});
