import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { canClearCache, NodeReleases } from './node-releases.ts';
import { ReleaseSource } from './source.ts';

const {
  // The production environment of this example. Set your own environment URL to run your own code.
  RELEASE_URL = 'https://production-hono-live-releases-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app',
  ALLOWED_RELEASE_HOSTS = 'zephyrcloud.app',
  CHECK_MS = '2000',
  PORT = '8080',
} = process.env;

const releases = new NodeReleases(new ReleaseSource(RELEASE_URL, ALLOWED_RELEASE_HOSTS));
let lastError: string | null = null;

if (!canClearCache) {
  console.warn(
    `Node.js ${process.version} does not have module.clearCache(). ` +
      'New releases still load without a restart, but every old release stays in memory.'
  );
}

async function check() {
  try {
    if (await releases.refresh()) console.log(`Release ${releases.currentId} is live`);
    lastError = null;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    // Report a problem one time, not at each check.
    if (message !== lastError) {
      console.error(`Cannot load the new release. ${releases.currentId ?? 'No release'} stays live. ${message}`);
    }
    lastError = message;
  }
  setTimeout(check, Number(CHECK_MS));
}

const host = new Hono();

host.get('/_host', c =>
  c.json({
    runtime: `Node.js ${process.version}`,
    release: releases.currentId ?? null,
    clearCache: canClearCache,
    loaded: releases.loaded,
    cleared: releases.cleared,
    lastError,
  })
);
host.all('*', c => releases.fetch(c.req.raw));

for (const signal of ['SIGINT', 'SIGTERM'] as const) process.once(signal, () => process.exit());

await check();
serve({ fetch: host.fetch, port: Number(PORT) }, ({ port }) => console.log(`http://localhost:${port}`));
