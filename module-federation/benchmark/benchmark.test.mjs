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
