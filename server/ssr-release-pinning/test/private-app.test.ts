import { expect, test, vi } from 'vitest';
import { renderPage, type RenderConfig } from '../server/render';

const TOKEN = 'secret-test-token';
const SHELL = '<html><body><div id="root"></div></body></html>';
const PAGE = new URL('https://shop.example/');
let selectors = 0;

/** Zephyr with one private app. Records each request that the server sends. */
function mockZephyr(appIsPrivate = true) {
  const requests: { url: URL; authorization: string | null; redirect?: string }[] = [];
  vi.stubGlobal('fetch', async (input: string | URL, init?: RequestInit) => {
    const url = new URL(input);
    const authorization = new Headers(init?.headers).get('authorization');
    requests.push({ url, authorization, redirect: init?.redirect });
    if (url.pathname !== '/v2/builder-public-api/resolve') return new Response(SHELL);
    if (authorization === 'Bearer expired-token') return new Response('', { status: 401 });
    if (appIsPrivate && authorization !== `Bearer ${TOKEN}`) {
      return Response.json(
        { message: 'not found', description: '{"code":"NOT_FOUND_APPLICATION"}' },
        { status: 404 }
      );
    }
    if (url.searchParams.get('version') === 'missing') {
      return Response.json({ description: '{"code":"NOT_FOUND_DEFAULT_ENV"}' }, { status: 404 });
    }
    return Response.json(
      { value: { default_url: 'https://pinned-ze.zephyrcloud.app' } },
      { headers: appIsPrivate ? { 'cache-control': 'private, no-store' } : {} }
    );
  });
  return requests;
}

/** Each call uses a new selector, because the server caches the answers. */
async function render(config: Partial<RenderConfig>, url = PAGE) {
  const logs = [vi.spyOn(console, 'error'), vi.spyOn(console, 'warn')].map(spy =>
    spy.mockImplementation(() => {})
  );
  const response = await renderPage(url, {
    ZEPHYR_SELECTOR: `env-${selectors++}`,
    RUNTIME: 'test',
    ...config,
  });
  const body = await response.text();
  const logged = logs
    .flatMap(spy => spy.mock.calls.flat())
    .map(value => (value instanceof Error ? `${value.stack} ${value.cause}` : String(value)))
    .join('\n');
  return { response, body, everything: [body, logged, ...response.headers].join('\n') };
}

test('sends the token to the Zephyr API only and renders the private app', async () => {
  const requests = mockZephyr();
  const { response, everything } = await render({ ZEPHYR_API_TOKEN: TOKEN });

  expect(response.status).toBe(200);
  expect(response.headers.get('x-zephyr-render')).toBe('ssr');
  expect(requests[0]).toMatchObject({ authorization: `Bearer ${TOKEN}`, redirect: 'manual' });
  expect(requests[0].url.origin).toBe('https://api.zephyr-cloud.io');
  expect(requests.length).toBe(2);
  expect(requests[1].authorization).toBeNull();
  expect(everything).not.toContain(TOKEN);
});

test('does not let shared caches store a private result', async () => {
  mockZephyr();
  const config = { ZEPHYR_API_TOKEN: TOKEN };
  const page = await render(config);
  const file = await render(config, new URL('/logo.svg', PAGE));
  expect(page.response.headers.get('cache-control')).toBe('private, no-store');
  expect(file.response.status).toBe(302);
  expect(file.response.headers.get('cache-control')).toBe('private, no-store');
});

test('does not need a token for a public app', async () => {
  const requests = mockZephyr(false);
  const { response } = await render({});
  expect(response.status).toBe(200);
  expect(requests[0].authorization).toBeNull();
  expect(response.headers.get('cache-control')).toBeNull();
});

test('explains a 404 without a token', async () => {
  const requests = mockZephyr();
  const { response, body } = await render({});
  expect(requests[0].authorization).toBeNull();
  expect(response.status).toBe(502);
  expect(body).toContain('If it is private, set ZEPHYR_API_TOKEN on the server, or make the app public.');
});

test('explains a 404 with a token that cannot read the app', async () => {
  mockZephyr();
  const { response, body, everything } = await render({ ZEPHYR_API_TOKEN: 'other-token' });
  expect(response.status).toBe(502);
  expect(body).toContain('cannot read this app');
  expect(everything).not.toContain('other-token');
});

test('explains a token that Zephyr rejects', async () => {
  mockZephyr();
  const { response, body, everything } = await render({ ZEPHYR_API_TOKEN: 'expired-token' });
  expect(response.status).toBe(502);
  expect(body).toContain('The token is not valid or has expired');
  expect(everything).not.toContain('expired-token');
});

test('explains a selector that does not exist', async () => {
  mockZephyr();
  const { body } = await render({ ZEPHYR_API_TOKEN: TOKEN, ZEPHYR_SELECTOR: 'missing' });
  expect(body).toContain('found no build for "missing"');
  expect(body).not.toContain('ZEPHYR_API_TOKEN');
});

test('does not send the token to another API host', async () => {
  const requests = mockZephyr();
  await render({ ZEPHYR_API_TOKEN: TOKEN, ZEPHYR_API: 'https://api.example.com' });
  expect(requests[0].url.origin).toBe('https://api.example.com');
  expect(requests[0].authorization).toBeNull();
});

test('does not show a token with a line break', async () => {
  const requests = mockZephyr();
  const { response, everything } = await render({ ZEPHYR_API_TOKEN: `${TOKEN}\nsecond-line` });
  expect(response.status).toBe(502);
  expect(requests.length).toBe(0);
  expect(everything).toContain('ZEPHYR_API_TOKEN contains');
  expect(everything).not.toContain(TOKEN);
});
