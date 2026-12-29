import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { verifyHeaders } from './adapters/with-tap.mjs';
import { capture, inspect, ready, routes, shop } from './journeys/storefront.mjs';
import { examples, modes, router, ssr } from './matrix.mjs';
import { observe } from './metrics.mjs';
import { validateMatrix, verifyInspector, verifyManifest, verifyRequests } from './proof.mjs';
import { rotation, summarize, table } from './report.mjs';

const { chromium } = createRequire(new URL('../../scripts/package.json', import.meta.url))(
  '@playwright/test'
);
const { values } = parseArgs({
  options: {
    pins: { type: 'string' },
    output: { type: 'string', default: 'test-results/benchmark' },
    public: { type: 'boolean' },
    parity: { type: 'boolean' },
  },
});
assert(values.pins, 'Provide --pins <deployment-index.json>');
const commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const pins = JSON.parse(await readFile(values.pins, 'utf8'));
validateMatrix(pins, commit, values.public);
const out = values.output;
await mkdir(out, { recursive: true });
const browser = await chromium.launch();
const results = {};
const raw = {};
const parity = {};

async function visit(name, mode, path, action) {
  const pin = pins.examples[name][mode];
  const page = await browser.newPage({
    viewport: { width: 1440, height: 960 },
    serviceWorkers: 'block',
  });
  page.setDefaultTimeout(30000);
  page.setDefaultNavigationTimeout(45000);
  try {
    const sample = await observe(page, mode === 'composed' && pin.release ? pin : undefined);
    const response = await page.goto(pin.url + path, { waitUntil: 'domcontentloaded' });
    assert(
      response?.ok() && response.url() === pin.url + path,
      'Preview redirected or unavailable'
    );
    const headers = await response.allHeaders();
    const delivery = verifyHeaders(mode, headers, pin);
    if (name === ssr) {
      assert.match(await response.text(), /data-build="stable"/, 'Expected stable server HTML');
      if (mode !== 'composed') assert.equal(headers['x-zephyr-origin'], pin.client);
      if (mode === 'classic' || mode === 'composed') {
        assert.equal(headers['x-zephyr-cohort'], 'stable');
        await page
          .locator('#release')
          .getByText(/Hydrated/)
          .waitFor();
      }
    }
    return { delivery, ...(await action(page, sample, pin)) };
  } finally {
    await page.close();
  }
}

async function check(name, mode) {
  const evidence = await visit(name, mode, '/', async (page, sample, pin) => {
    await ready(page);
    const initial = await capture(page, join(out, name + '-' + mode + '.png'));
    await shop(page);
    const checkout = await capture(page, join(out, name + '-' + mode + '-checkout.png'));
    const before = await sample();
    const inspectingHost = name === router && mode === 'composed';
    const [response] = await Promise.all([
      inspectingHost ? page.waitForResponse(pin.url + '/mf-manifest.json') : undefined,
      inspect(page),
    ]);
    const after = await sample();
    let manifest;
    if (inspectingHost) {
      const url = pins.examples[name].classic.url + '/mf-manifest.json';
      const expected = await fetch(url, { redirect: 'error' });
      assert(response.ok() && expected.ok, 'Cannot verify inspector manifest');
      manifest = {
        actual: await response.body(),
        expected: Buffer.from(await expected.arrayBuffer()),
      };
    }
    verifyInspector(name, mode, pin, before.urls, after.urls, manifest);
    const inspector = {
      extraRequests: after.requests - before.requests,
      extraTransfer: after.transfer - before.transfer,
      extraJsBrotli: after.js.brotli - before.js.brotli,
    };
    return { initial, checkout, inspector };
  });
  if (name === router) {
    evidence.routes = {};
    for (const [path, test] of Object.entries(routes)) {
      evidence.routes[path] = await visit(name, mode, path, async (page, sample) => {
        await test(page);
        const { urls, ...metrics } = await sample();
        return metrics;
      });
    }
  }
  return evidence;
}

async function measure(name, mode) {
  return visit(name, mode, '/', async (page, sample) => {
    await ready(page);
    const readyMs = await page.evaluate(() => performance.now());
    const { urls: initialURLs, ...initial } = await sample();
    const checkoutMs = await shop(page);
    const { urls, ...checkout } = await sample();
    // The on-demand design provider loads only during parity checks.
    const pin = pins.examples[name][mode];
    verifyRequests(mode, pin, initialURLs, false);
    verifyRequests(mode, pin, urls, false);
    return { initial: { ...initial, readyMs }, checkout: { ...checkout, checkoutMs } };
  });
}

const failures = [];
try {
  for (const name of Object.keys(examples)) {
    const variants = modes(name, values.public);
    parity[name] = {};
    for (const mode of variants) {
      try {
        const pin = pins.examples[name][mode];
        if (mode !== 'composed' || pin.release) await verifyManifest(name, mode, pin);
        if (mode === 'classic')
          for (const remote of pin.remotes) await verifyManifest(name, 'remote', remote);
        const proof = await check(name, mode);
        parity[name][mode] = proof;
        const reference = parity[name][variants[0]];
        for (const stage of ['initial', 'checkout']) {
          assert.deepEqual(proof[stage], reference[stage], `${name}/${mode} differs at ${stage}`);
        }
        console.log('PASS', name, mode);
      } catch (error) {
        failures.push(`${name}/${mode}: ${error.message}`);
        console.error(failures.at(-1));
      }
    }
  }
  await writeFile(
    join(out, 'parity.json'),
    JSON.stringify({ commit, pins, browser: browser.version(), parity, failures }, null, 2)
  );
  assert.equal(failures.length, 0, 'Parity gate failed');
  if (!values.parity) {
    for (const name of Object.keys(examples)) {
      const variants = modes(name, values.public);
      raw[name] = Object.fromEntries(variants.map(key => [key, []]));
      // Two complete rotations put each build in every order position twice.
      for (let round = 0; round < 2 * variants.length; round++) {
        for (const mode of rotation(name, round, values.public)) {
          const { delivery, ...metrics } = await measure(name, mode);
          raw[name][mode].push({ round, delivery, metrics });
          console.log(
            'sample',
            name,
            mode,
            round,
            metrics.initial.js.brotli,
            metrics.checkout.js.brotli
          );
        }
      }
      await writeFile(join(out, 'samples.json'), JSON.stringify(raw));
      results[name] = Object.fromEntries(
        variants.map(mode => [mode, summarize(raw[name][mode].map(row => row.metrics))])
      );
    }
    // Reject a moved alias even if the page continued to render during sampling.
    for (const [name, row] of Object.entries(pins.examples)) {
      if (!values.public && row.composed.release)
        await verifyManifest(name, 'composed', row.composed);
      for (const mode of modes(name, true)) await verifyManifest(name, mode, row[mode]);
      for (const remote of row.classic.remotes) await verifyManifest(name, 'remote', remote);
    }
    const report = {
      commit,
      measuredAt: new Date().toISOString(),
      browser: browser.version(),
      node: process.version,
      publicOnly: !!values.public,
      pins,
      results,
      raw,
    };
    await writeFile(join(out, 'results.json'), JSON.stringify(report, null, 2) + '\n');
    await writeFile(join(out, 'table.md'), table(results, values.public) + '\n');
  }
} finally {
  await browser.close();
}
