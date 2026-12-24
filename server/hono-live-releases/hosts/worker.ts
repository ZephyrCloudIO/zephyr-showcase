import { Hono } from 'hono';
import { assertHealthy, ReleaseSource, type Release } from './source.ts';

/** The part of the Worker Loader binding that this host uses. */
interface WorkerLoader {
  get(id: string, getCode: () => Promise<WorkerCode>): { getEntrypoint(): { fetch(request: Request): Promise<Response> } };
}

interface WorkerCode {
  compatibilityDate: string;
  mainModule: string;
  modules: Record<string, { js: string }>;
  env: { RUNTIME: string };
  globalOutbound: null;
}

interface Bindings {
  LOADER: WorkerLoader;
  RELEASE_URL: string;
  ALLOWED_RELEASE_HOSTS: string;
  CHECK_MS: string;
}

// Each isolate of this host has its own copy. Keep plain values only: a request must not wait
// for the promise of another request.
let live: Release | undefined;
let checkedAt = 0;
let lastError: string | null = null;

/** Sends a request to a release in its own isolate. The runtime can reuse a warm isolate with the same ID. */
function run(env: Bindings, release: Release, request: Request): Promise<Response> {
  const worker = env.LOADER.get(release.id, async () => ({
    compatibilityDate: '2026-10-01',
    mainModule: release.entry,
    modules: Object.fromEntries(Object.entries(release.files).map(([file, js]) => [file, { js }])),
    env: { RUNTIME: 'Cloudflare Workers' },
    // The release has no network access. Give it bindings in `env` for the services that it needs.
    globalOutbound: null,
  }));
  return worker.getEntrypoint().fetch(request);
}

/** After an error, the current release continues to serve. */
async function refresh(env: Bindings): Promise<void> {
  checkedAt = Date.now();
  try {
    const next = await new ReleaseSource(env.RELEASE_URL, env.ALLOWED_RELEASE_HOSTS).next(live?.id);
    if (next) {
      await assertHealthy(request => run(env, next, request));
      live = next;
      console.log(`Release ${next.id} is live`);
    }
    lastError = null;
  } catch (error) {
    lastError = error instanceof Error ? error.message : String(error);
    console.error(`Cannot load the new release. ${live?.id ?? 'No release'} stays live. ${lastError}`);
  }
}

const host = new Hono<{ Bindings: Bindings }>();

host.use(async (c, next) => {
  if (!live) {
    await refresh(c.env);
  } else if (Date.now() - checkedAt >= Number(c.env.CHECK_MS)) {
    // Workers have no background timer, so a request starts the check. It does not wait for the result.
    c.executionCtx.waitUntil(refresh(c.env));
  }
  await next();
});
host.get('/_host', c =>
  c.json({ runtime: 'Cloudflare Workers', release: live?.id ?? null, lastError })
);
host.all('*', c => (live ? run(c.env, live, c.req.raw) : c.text('No release is loaded yet', 503)));

export default host;
