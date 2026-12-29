// Local size experiment. Live preview verification and timings stay in run.mjs.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { adapterRevision } from '../adapters/with-tap.mjs';
import { ready, shop, inspect, routes, capture } from '../journeys/storefront.mjs';
import { examples, nativeInputs, router, ssr } from '../matrix.mjs';
import { observe, sizes } from '../metrics.mjs';
import { remainingBytes } from '../report.mjs';
import { validateMatrix } from '../proof.mjs';
import { linkStore } from './link.mjs';
import { compileNative, replayRenderer } from './native.mjs';

const { chromium } = createRequire(new URL('../../../scripts/package.json', import.meta.url))(
  '@playwright/test'
);
const { values } = parseArgs({
  options: {
    root: { type: 'string' },
    pins: { type: 'string' },
    output: { type: 'string' },
    replay: { type: 'boolean' },
  },
});
assert(
  values.root && values.pins && values.output && process.env.WITH_TAP_DIR,
  'Set WITH_TAP_DIR and provide --root, --pins and the existing release --output'
);
const tap = resolve(process.env.WITH_TAP_DIR);
const root = resolve(values.root);
const out = resolve(values.output);
const read = (file) => JSON.parse(readFileSync(file, 'utf8'));
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
const pins = read(values.pins);
const commit = git(root, 'rev-parse', 'HEAD');
validateMatrix(pins, values.replay ? pins.commit : commit, true);
if (values.replay) {
  // Only the standalone controls can change. Keep all original deployment proofs intact.
  const stores = Object.keys(examples).map(name => 'module-federation/' + name);
  git(root, 'diff', '--exit-code', pins.commit, 'HEAD', '--', ...stores);
  assert.equal(git(root, 'status', '--porcelain', '--', ...stores), '');
}
assert.equal(git(tap, 'rev-parse', 'HEAD'), adapterRevision);
assert.equal(
  git(tap, 'status', '--porcelain', '--', 'packages/zephyr-edge-packer', 'pnpm-lock.yaml'),
  ''
);

if (values.replay) {
  await replayRenderer({ tap, baseline: join(root, 'module-federation/baseline', ssr), out });
}

function shell(dir, name, native) {
  const html = readFileSync(join(dir, 'index.html'), 'utf8');
  if (name !== ssr) return html;
  // Isolate the server renderer and its message channels from the test runner.
  const markup = execFileSync(
    process.execPath,
    [
      '--input-type=module',
      '-e',
      `
    import { render } from '${native && values.replay ? './native-replay.mjs' : './render.js'}';
    const response = await render(${native});
    if (!response.ok) throw Error('SSR failed');
    const body = (await response.text()).match(/<body[^>]*>([\\s\\S]*?)<\\/body>/)[1];
    process.stdout.write(body.trim(), () => process.exit(0));
  `,
    ],
    { cwd: out, encoding: 'utf8' }
  );
  assert(markup.startsWith('<div id="root">') && markup.includes('data-build="stable"'));
  return html.replace('<div id="root"></div>', () => markup);
}

const types = {
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
};
async function visit(browser, name, release, native) {
  const dir = join(out, 'dist', name);
  const html = shell(dir, name, native);
  const documents = new Set(['/']);
  if (name === router) for (const path of Object.keys(routes)) documents.add(path.split('?')[0]);
  const server = createServer((req, res) => {
    const path = req.url.split('?')[0];
    if (documents.has(path))
      return res.writeHead(200, { 'Content-Type': 'text/html;charset=utf-8' }).end(html);
    if (path === '/favicon.ico') return res.writeHead(204).end();
    let body = release.files.get(path.slice(1));
    if (
      (name === ssr && /^\/(zephyr\.svg|images\/[\w.-]+\.webp)$/.test(path)) ||
      (name === router && !native && path === '/mf-manifest.json')
    )
      body = readFileSync(join(dir, path));
    if (!body) return res.writeHead(404).end();
    res.writeHead(200, { 'Content-Type': types[extname(path)] ?? 'application/octet-stream' });
    res.end(body);
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const client = 'http://127.0.0.1:' + server.address().port;
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  const prefix = join(out, name + (native ? '-native-' : '-linked-'));
  try {
    const sample = await observe(page, { client, release: release.manifest });
    await page.goto(client);
    await ready(page);
    if (name === ssr)
      await page
        .locator('#release')
        .getByText(/Hydrated/)
        .waitFor();
    const checkpoint = async () => {
      const { js, css } = await sample();
      return { js, css };
    };
    const initial = await checkpoint();
    const first = await capture(page, prefix + 'initial.png');
    await shop(page);
    const checkout = await checkpoint();
    const last = await capture(page, prefix + 'checkout.png');
    await inspect(page);
    const inspector = await checkpoint();
    if (name === router) {
      for (const [path, check] of Object.entries(routes)) {
        const extra = await browser.newPage();
        try {
          await extra.goto(client + path);
          await check(extra);
        } finally {
          await extra.close();
        }
      }
    }
    const allJS = sizes(
      [...release.files].filter(([key]) => key.endsWith('.js')).map(([, v]) => v)
    );
    return {
      initial,
      checkout,
      inspector,
      allJS,
      parity: [first, last],
      hash: release.manifestHash,
    };
  } finally {
    await page.close();
    server.close();
  }
}

const browser = await chromium.launch();
const result = {
  scope: values.replay ? 'local-paired-replay' : 'local-paired-size',
  ...(values.replay ? { hostSource: pins.commit } : {}),
  commit,
  adapterRevision,
  node: process.version,
  browser: browser.version(),
  examples: {},
};
try {
  for (const name of Object.keys(examples)) {
    const cwd = join(root, 'module-federation', name);
    const baseline = join(root, 'module-federation/baseline', name);
    const packs = join(out, 'packs', name);
    const selection = read(join(packs, 'selection.json'));
    const { classic } = pins.examples[name];
    assert.deepEqual(
      [selection.host, ...selection.remotes].map((p) => [p.appUid, p.snapshot]),
      [classic, ...classic.remotes].map((p) => [p.uid, p.snapshot])
    );
    assert.equal(
      selection.angular,
      Object.hasOwn(read(join(baseline, 'package.json')).dependencies, '@angular/core')
    );
    const linked = await linkStore({ tap, cwd, packs, selection });
    assert.deepEqual(linked.manifest, read(join(out, 'dist', name, 'release.json')));
    const native = await compileNative({
      tap,
      cwd,
      baseline,
      commit,
      client: nativeInputs[name],
    });
    assert.equal(native.manifest.compiler, linked.manifest.compiler);
    assert.equal(native.manifest.selections.length, 1);
    assert.equal(native.manifest.selections[0].snapshot, commit);
    const a = await visit(browser, name, native, true);
    const b = await visit(browser, name, linked, false);
    assert.deepEqual(b.parity, a.parity, name + ' markup or pixel mismatch');
    const remaining = {};
    for (const stage of ['initial', 'checkout']) {
      const local = a[stage].js.brotli;
      const composed = b[stage].js.brotli;
      remaining[stage] = remainingBytes(local, composed);
      console.log(name, stage, local, composed, remaining[stage], 'bytes left to cut');
    }
    result.examples[name] = { compiler: native.manifest.compiler, native: a, linked: b, remaining };
  }
  writeFileSync(join(out, 'comparison.json'), JSON.stringify(result, null, 2) + '\n');
} finally {
  await browser.close();
}
