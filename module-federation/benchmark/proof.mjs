import assert from 'node:assert/strict';
import { examples, modes, ssr } from './matrix.mjs';
import { checkComposition } from './adapters/with-tap.mjs';

export function origin(value) {
  const url = new URL(value);
  assert.equal(url.protocol, 'https:');
  assert.equal(url.origin, value, 'Use an immutable HTTPS origin without a path or credentials');
  assert(!url.hostname.startsWith('production-'), 'Production aliases cannot identify previews');
  return url.origin;
}

function validateBuild(build, commit) {
  assert.equal(build.commit, commit, 'Deployment commit mismatch');
  assert(build.version && build.snapshot, 'Missing Zephyr version or snapshot');
  origin(build.url);
  if (build.client) origin(build.client);
}

export function validateMatrix(index, commit, publicOnly = false) {
  assert.match(commit, /^[a-f0-9]{40}$/);
  assert.equal(index.commit, commit, 'Preview index is stale');
  const seen = new Set();
  for (const name of Object.keys(examples)) {
    const row = index.examples[name];
    for (const mode of modes(name, publicOnly)) {
      const pin = row?.[mode];
      assert(pin, `Missing ${name}/${mode}`);
      validateBuild(pin, commit);
      assert(!seen.has(pin.url), 'Two modes share a deployment');
      seen.add(pin.url);
      if (name === ssr) assert(pin.client, 'SSR requires a separate pinned client');
    }
    const remotes = row.classic.remotes;
    assert.equal(remotes.length, name === 'react-rsbuild' ? 6 : 5, 'Wrong remote count');
    assert.equal(new Set(remotes.map(r => r.url)).size, remotes.length);
    for (const remote of remotes) validateBuild(remote, commit);
    assert.equal(new Set(remotes.map(r => r.snapshot)).size, remotes.length);
    if (!publicOnly) checkComposition(row.composed, row.classic);
  }
}

export function verifyRequests(mode, pin, urls, complete = true) {
  const seen = new Set(urls.map(url => new URL(url).origin));
  const expected = new Set([pin.url, pin.client ?? pin.url]);
  if (mode === 'classic') {
    for (const remote of pin.remotes) {
      expected.add(remote.url);
      if (complete) assert(seen.has(remote.url), 'Missing pinned remote ' + remote.url);
    }
    assert(
      urls.some(url => /\/(mf-manifest\.json|remoteEntry[^/]*\.js)(\?|$)/.test(url)),
      'No federation entry loaded'
    );
  } else {
    assert(
      !urls.some(url => /\/(mf-manifest\.json|remoteEntry[^/]*\.js)(\?|$)/.test(url)),
      'Unexpected federation entry'
    );
  }
  for (const host of seen) assert(expected.has(host), 'Unpinned response from ' + host);
  if (pin.client) assert(seen.has(pin.client), 'Missing pinned client');
}

export async function verifyManifest(name, mode, pin) {
  const client = pin.client ?? pin.url;
  const response = await fetch(origin(client) + '/zephyr-manifest.json', { redirect: 'error' });
  assert(response.ok, 'Cannot read Zephyr manifest for ' + client);
  const { zeVars, dependencies } = await response.json();
  assert(
    pin.buildId && zeVars?.ZE_PUBLIC_BENCHMARK_ID === pin.buildId,
    'Preview has changed since upload'
  );
  assert.equal(zeVars?.ZE_PUBLIC_BENCHMARK_COMMIT, pin.commit, 'Unexpected deployed commit');
  assert.equal(zeVars?.ZE_PUBLIC_BENCHMARK_MODE, mode, 'Unexpected deployed mode');
  if (mode === 'classic' && name !== ssr) {
    const resolved = Object.values(dependencies).map(d => new URL(d.remote_entry_url).origin);
    assert.deepEqual(
      resolved.sort(),
      pin.remotes.map(r => r.url).sort(),
      'Host did not pin these remotes'
    );
  }
}
