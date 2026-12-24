import { createServer } from 'node:http';
import { canClearCache, Releases } from './releases.ts';

const {
  // The production environment of this example. Set your own environment URL to run your own code.
  RELEASE_URL = 'https://production-node-clear-cache-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app',
  ALLOWED_RELEASE_HOSTS = 'zephyrcloud.app',
  CLEAR_CACHE = 'true',
  POLL_MS = '2000',
  PORT = '8080',
} = process.env;

const releases = new Releases({
  url: RELEASE_URL,
  allowedHosts: ALLOWED_RELEASE_HOSTS.split(',').map(host => host.trim()).filter(Boolean),
  clear: CLEAR_CACHE !== 'false',
});

if (!canClearCache) {
  console.warn(
    `Node.js ${process.version} does not have module.clearCache(). ` +
      'New releases still load without a restart, but every old release stays in memory.'
  );
}

let lastError: string | undefined;

async function poll() {
  try {
    if (await releases.refresh()) console.log(`Release ${releases.currentId} is live`);
    lastError = undefined;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    // Report a problem one time, not at each poll.
    if (message !== lastError) {
      console.error(`Cannot load the new release. ${releases.currentId ?? 'No release'} stays live. ${message}`);
    }
    lastError = message;
  }
  setTimeout(poll, Number(POLL_MS));
}

function status() {
  return {
    release: releases.currentId ?? null,
    node: process.version,
    clearCache: canClearCache && CLEAR_CACHE !== 'false',
    loaded: releases.loaded,
    cleared: releases.cleared,
    heapMB: Number((process.memoryUsage().heapUsed / 1e6).toFixed(1)),
    uptimeSeconds: Math.round(process.uptime()),
    lastError: lastError ?? null,
  };
}

const page = (content: string) => `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<meta http-equiv="refresh" content="2">
<title>Release ${releases.currentId}</title>
<style>
  body { max-width: 40rem; margin: 3rem auto; padding: 0 1rem; font: 1rem/1.5 system-ui; }
  dl { display: grid; grid-template-columns: max-content 1fr; gap: .25rem 1.5rem; padding-top: 1.5rem; border-top: 1px solid #8886; }
  dd { margin: 0; font-family: ui-monospace, monospace; overflow-wrap: anywhere; }
</style>
<main>${content}</main>
<dl>${Object.entries(status()).map(([name, value]) => `<dt>${name}</dt><dd>${escape(String(value))}</dd>`).join('')}</dl>
</html>`;

const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;');

const server = createServer(async (request, response) => {
  if (request.url === '/status') {
    response.setHeader('content-type', 'application/json');
    response.end(JSON.stringify(status()));
    return;
  }
  if (request.url !== '/') {
    response.writeHead(404).end();
    return;
  }
  if (!releases.currentId) {
    response.writeHead(503, { 'retry-after': '2' }).end('No release is loaded yet');
    return;
  }
  try {
    const html = await releases.use(async release => page(await release.render()));
    response.setHeader('content-type', 'text/html; charset=utf-8');
    response.end(html);
  } catch (error) {
    console.error(error);
    response.writeHead(500).end('The release failed');
  }
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) process.once(signal, () => process.exit());

await poll();
server.listen(Number(PORT), () => console.log(`http://localhost:${PORT}`));
