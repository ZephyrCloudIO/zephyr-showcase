import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { adapterRevision } from './with-tap.mjs';
import { ssr } from '../matrix.mjs';
import { verifyManifest } from '../proof.mjs';
import { remotes } from '../../ssr-runtime-remotes/shared/remotes.ts';

// Vite has no static federation dependencies for this runtime-only host. Read the
// same deployment record as Fastify and exclude the candidate product release.
export function runtimeDependencies(classic, deployment) {
  assert.equal(deployment.url, classic.url, 'Fastify and the client use different versions');
  const dependencies = {};
  assert.equal(classic.remotes.length, Object.keys(remotes).length);
  const used = new Set();
  for (const [key, { name }] of Object.entries(remotes)) {
    const { url, applicationUid } = deployment.builds[key];
    assert(
      classic.remotes.some(pin => pin.uid === applicationUid && pin.url === url),
      'Unpinned Fastify remote ' + key
    );
    assert(!used.has(url), 'Duplicate Fastify remote ' + key);
    used.add(url);
    dependencies[name] = {
      name,
      application_uid: applicationUid,
      remote_entry_url: url + '/remoteEntry.js',
      manifest_url: url + '/mf-manifest.json',
      default_url: url,
      library_type: 'var',
    };
  }
  return dependencies;
}

// Run in the private preview environment. No production origin or storage is used.
export async function composePreview(tap, name, classic, deployment) {
  const git = (...args) =>
    execFileSync('git', args, { cwd: tap, encoding: 'utf8' }).trim();
  assert.equal(git('rev-parse', 'HEAD'), adapterRevision);
  assert.equal(git('status', '--porcelain', '--untracked-files=no'), '');
  await verifyManifest(name, 'classic', classic);
  for (const remote of classic.remotes) {
    assert.equal(remote.commit, classic.commit);
    await verifyManifest(name, 'remote', remote);
  }
  const load = pkg => import(pathToFileURL(join(tap, 'packages', pkg, 'src/index.ts')).href);
  const { createEdgeWorker, memoryStorage, zeVarRollout } = await load('zephyr-edge-worker');
  const { zephyrManifestAdapter } = await load('zephyr-edge-contract');
  const dependencies = name === ssr ? runtimeDependencies(classic, deployment) : null;
  const manifestAdapter = dependencies
    ? {
        ...zephyrManifestAdapter,
        parse: raw => zephyrManifestAdapter.parse({ ...raw, dependencies }),
      }
    : zephyrManifestAdapter;
  const storage = memoryStorage();
  const worker = createEdgeWorker({
    manifestAdapter,
    allowPreviewOverrides: false,
    serviceName: 'storefront-benchmark',
    resolveOrigin: () => classic.url,
    resolveStorage: () => storage,
    rolloutPolicy: zeVarRollout({ defaultMode: 'on', defaultComposeMode: 'blocking' }),
  });
  const origins = new Set([classic.url, ...classic.remotes.map(pin => pin.url)]);
  const upstream = (input, init) => {
    const request = new Request(input, init);
    assert(origins.has(new URL(request.url).origin), 'Composition requested an unpinned origin');
    return fetch(request, { redirect: 'error' });
  };
  const pending = [];
  const response = await worker.handleRequest(
    new Request(classic.url + '/', { headers: { accept: 'text/html' } }),
    {},
    { waitUntil: task => pending.push(task) },
    upstream
  );
  await Promise.all(pending);
  assert(response.ok);
  assert.equal(response.headers.get('x-zephyr-edge-shake'), 'COMPOSED-IN-WORKER');
  const manifestHash = response.headers.get('x-zephyr-manifest-hash');
  assert.match(manifestHash, /^[a-f0-9]{16,128}$/);
  const html = await response.text();
  const prefix = 'composed-v2/' + manifestHash + '/static/';
  const publicPath = '/__edge/bundles/' + manifestHash + '/static/';
  assert(html.includes(publicPath));
  const bundles = new Map();
  for (const [key, { bytes }] of storage.store) {
    if (key.startsWith(prefix)) bundles.set(publicPath + key.slice(prefix.length), bytes);
  }
  assert(bundles.size > 0);
  return { html, bundles, manifestHash };
}
