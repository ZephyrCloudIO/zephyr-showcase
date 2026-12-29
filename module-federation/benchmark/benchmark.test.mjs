import assert from 'node:assert/strict';
import test from 'node:test';
import { adapterRevision, verifyHeaders } from './adapters/with-tap.mjs';
import { examples, modes, mixed, ssr } from './matrix.mjs';
import { sizes } from './metrics.mjs';
import { validateMatrix, verifyRequests } from './proof.mjs';
import { gap, rotation, stats, summarize, table } from './report.mjs';

const commit = 'a'.repeat(40);
function fixture() {
  let id = 0;
  const build = () => ({
    url: 'https://v' + ++id + '.example.org',
    version: 'v' + id,
    snapshot: 's' + id,
    commit,
  });
  const index = { commit, examples: {} };
  for (const name of Object.keys(examples)) {
    const row = (index.examples[name] = {});
    for (const mode of modes(name)) {
      row[mode] = build();
      if (name === ssr) row[mode].client = build().url;
    }
    row.classic.remotes = Array.from({ length: name === 'react-rsbuild' ? 6 : 5 }, build);
    Object.assign(row.composed, {
      adapterRevision,
      manifestHash: '0'.repeat(16),
      hostSnapshot: row.classic.snapshot,
      remoteSnapshots: row.classic.remotes.map(r => r.snapshot).sort(),
    });
  }
  return index;
}

test('all 23 deployments are mandatory, including the extra mixed monoliths', () => {
  const index = fixture();
  validateMatrix(index, commit);
  let count = 0;
  for (const row of Object.values(index.examples)) {
    for (const [mode, build] of Object.entries(row)) {
      count++;
      delete row[mode];
      assert.throws(() => validateMatrix(index, commit), /Missing/);
      row[mode] = build;
    }
  }
  assert.equal(count, 23);
});

test('public reproduction cannot pass the full gate', () => {
  const index = fixture();
  for (const row of Object.values(index.examples)) delete row.composed;
  validateMatrix(index, commit, true);
  assert.throws(() => validateMatrix(index, commit));
});

test('reject stale, duplicate and cross-revision previews', () => {
  for (const mutate of [
    row => {
      row.vite.commit = 'b'.repeat(40);
    },
    row => {
      row.classic.remotes[1].commit = 'b'.repeat(40);
    },
    row => {
      row.classic.url = row.vite.url;
    },
    row => {
      row.composed.hostSnapshot = 'different';
    },
    row => {
      row.composed.remoteSnapshots.pop();
    },
    row => {
      row.composed.adapterRevision = 'unverified';
    },
    row => {
      row.vite.url = 'https://production-example.zephyrcloud.app';
    },
  ]) {
    const index = fixture();
    mutate(index.examples[mixed]);
    assert.throws(() => validateMatrix(index, commit));
  }
});

test('require observed composition and the expected manifest on every visit', () => {
  const pin = fixture().examples[mixed].composed;
  const headers = { 'x-zephyr-edge-shake': 'HIT', 'x-zephyr-manifest-hash': pin.manifestHash };
  verifyHeaders('composed', headers, pin);
  assert.throws(() => verifyHeaders('composed', {}, pin));
  assert.throws(() => verifyHeaders('classic', headers, pin));
  assert.throws(() =>
    verifyHeaders('composed', { ...headers, 'x-zephyr-manifest-hash': 'old' }, pin)
  );
});

test('check the remotes that Chromium actually loaded', () => {
  const pin = fixture().examples[mixed].classic;
  const urls = pin.remotes.map(r => r.url + '/mf-manifest.json');
  verifyRequests('classic', pin, urls);
  assert.throws(() => verifyRequests('classic', pin, urls.slice(1)));
  assert.throws(() =>
    verifyRequests('classic', pin, [...urls, 'https://other.example.org/main.js'])
  );
  assert.throws(() => verifyRequests('vite', pin, urls));
});

test('count compressed response bytes separately and reject a missing body', () => {
  const chunk = Buffer.from('storefront'.repeat(128));
  const one = sizes([chunk]);
  assert.equal(sizes([chunk, chunk]).brotli, 2 * one.brotli);
  assert.throws(() => sizes([undefined]));
});

test('rotate each variant through every position', () => {
  const order = modes(mixed);
  for (const position of order.keys()) {
    assert.equal(new Set(order.map((_, i) => rotation(mixed, i)[position])).size, order.length);
  }
});

test('report both gains and regressions against each native build', () => {
  assert.deepEqual(stats([12, 7, 6, 15]), { median: 9.5, min: 6, max: 15 });
  assert.equal(gap(1536, 1024), '+0.5 KiB (+50.0%)');
  assert.equal(gap(1024, 2048), '-1.0 KiB (-50.0%)');
  assert.throws(() => gap(1, 0));
  const results = {};
  for (const name of Object.keys(examples)) {
    results[name] = {};
    for (const mode of modes(name)) {
      const js = { brotli: mode === 'composed' ? 1536 : 1024 };
      results[name][mode] = summarize([{ initial: { js }, checkout: { js } }]);
    }
  }
  assert.equal(table(results).match(/\+50\.0%/g).length, 18);
});

test('bind both Fastify servers to the uploaded clients', async () => {
  const { assemble } = await import('./assemble.mjs');
  const builds = fixture();
  const services = { commit, ssr: {}, composed: {} };
  for (const [name, row] of Object.entries(builds.examples)) {
    services.composed[name] = row.composed;
    delete row.composed;
  }
  for (const mode of ['classic', 'vite']) {
    const pin = builds.examples[ssr][mode];
    services.ssr[mode] = { url: pin.url, clientSnapshot: pin.snapshot };
    pin.url = pin.client;
    delete pin.client;
  }
  const pins = assemble(builds, services, commit, false);
  assert.equal(pins.examples[ssr].classic.client, builds.examples[ssr].classic.url);
  services.ssr.classic.clientSnapshot = 'stale';
  assert.throws(() => assemble(builds, services, commit, false), /Wrong Fastify/);
});

test('the router inspector may read only the pinned host manifest after checkout', async () => {
  const { verifyInspector } = await import('./proof.mjs');
  const { router } = await import('./matrix.mjs');
  const pin = fixture().examples[router].composed;
  const boot = pin.url + '/__edge/bundles/key/boot.js';
  const url = pin.url + '/mf-manifest.json';
  const actual = Buffer.from('{"name":"host"}');
  const matching = { actual, expected: actual };
  const check = (before, after, manifest = matching) =>
    verifyInspector(router, 'composed', pin, before, after, manifest);
  check([boot], [boot, url]);
  assert.throws(() => check([boot, url], [boot, url]), /Unexpected federation/);
  assert.throws(() => check([boot], [boot, url, url]), /one manifest/);
  assert.throws(() => check([boot], [boot, url, pin.url + '/remoteEntry.js']));
  assert.throws(() => check([boot], [boot, url], { actual, expected: Buffer.from('{}') }));
  assert.throws(() => verifyInspector(mixed, 'composed', pin, [boot], [boot, url], matching));
});

test('the SSR edge pack declares the same requests as the runtime', async () => {
  const { edgeOptions } = await import('./adapters/build.mjs');
  const { remotes } = await import('../ssr-runtime-remotes/shared/remotes.ts');
  const options = edgeOptions(ssr, true, 'vite', 'ssr-test');
  assert.deepEqual(Object.keys(options.federation.remotes), Object.values(remotes).map(r => r.name));
  const ids = options.host.requests();
  assert.equal(ids.length, 10);
  assert(ids.includes('ssr_product/ProductDetail'));
  assert.equal(edgeOptions(ssr, false, 'rsbuild', 'remote').host, undefined);
});

test('Angular compiles partial declarations in production and includes the Rspack stylesheet', async () => {
  const { edgeOptions } = await import('./adapters/build.mjs');
  for (const bundler of ['vite', 'rspack']) {
    const options = edgeOptions('angular-' + bundler, true, bundler, 'host');
    assert.equal(options.entry[0], options.shims[0].match);
    assert.match(options.shims[0].contents, /enableProdMode\(\)/);
    assert.equal(options.entry.includes('../shared/store.css'), bundler === 'rspack');
  }
  assert.equal(edgeOptions('angular-vite', false, 'vite', 'remote').shims[0].match,
    '../../shared/entry');
  assert.deepEqual(edgeOptions(mixed, true, 'vite', 'test'), { appUid: 'test' });
});

test('composition uses the stable server pins and rejects a different product', async () => {
  const { runtimeDependencies } = await import('./adapters/compose.mjs');
  const { remotes } = await import('../ssr-runtime-remotes/shared/remotes.ts');
  const classic = fixture().examples[ssr].classic;
  const builds = { candidate: { url: 'https://candidate.example.org' } };
  for (const [i, key] of Object.keys(remotes).entries()) {
    const pin = classic.remotes[i];
    pin.uid = key;
    builds[key] = { url: pin.url, applicationUid: pin.uid };
  }
  const deployment = { url: classic.url, builds };
  const deps = runtimeDependencies(classic, deployment);
  assert.equal(Object.keys(deps).length, 5);
  assert.equal(deps.ssr_product.default_url, builds.product.url);
  builds.product.url = builds.candidate.url;
  assert.throws(() => runtimeDependencies(classic, deployment), /Unpinned Fastify remote/);
});
