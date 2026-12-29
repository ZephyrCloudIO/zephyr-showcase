import { renderer, serverRemotes } from './renderer.mjs';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { adapterRevision } from '../adapters/with-tap.mjs';
import { clientInputs, examples, router, ssr } from '../matrix.mjs';
import { validateMatrix, verifyManifest } from '../proof.mjs';
import { compileStore } from './storefront.mjs';

const { values } = parseArgs({
  options: {
    root: { type: 'string', default: '.' },
    pins: { type: 'string' },
    inputs: { type: 'string' },
    output: { type: 'string' },
  },
});
assert(
  values.pins && values.output && process.env.WITH_TAP_DIR,
  'Set WITH_TAP_DIR and provide --pins and --output'
);
const tap = resolve(process.env.WITH_TAP_DIR),
  root = resolve(values.root);
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
assert.equal(git(tap, 'rev-parse', 'HEAD'), adapterRevision);
assert.equal(
  git(tap, 'status', '--porcelain', '--', 'packages/zephyr-edge-packer', 'pnpm-lock.yaml'),
  ''
);
const pins = JSON.parse(readFileSync(values.pins));
validateMatrix(pins, git(root, 'rev-parse', 'HEAD'), true);
const output = resolve(values.output);
mkdirSync(output, { mode: 0o700 });
for (const name of Object.keys(examples)) {
  const { classic } = pins.examples[name];
  await verifyManifest(name, 'classic', classic);
  for (const pin of classic.remotes) await verifyManifest(name, 'remote', pin);
  const out = join(output, 'packs', name);
  const hydration =
    name === ssr ? Object.values(await serverRemotes(join(root, 'module-federation', name))) : [];
  const release = await compileStore({
    tap,
    root,
    name,
    classic,
    out,
    hydration,
    client: clientInputs[name],
    inputs: values.inputs,
  });
  const dir = join(output, 'dist', name);
  for (const [key, bytes] of release.files) {
    const path = join(dir, key);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, bytes);
  }
  if (name === ssr)
    cpSync(
      join(root, 'module-federation', name, 'node_modules/zephyr-examples-storefront/dist/public'),
      dir,
      { recursive: true }
    );
  if (name === router) {
    const response = await fetch(classic.url + '/mf-manifest.json', { redirect: 'error' });
    assert(response.ok, 'Missing router inspector data');
    writeFileSync(join(dir, 'mf-manifest.json'), await response.text());
  }
  const mount = name.startsWith('angular') ? '<app-root></app-root>' : '<div id="root"></div>';
  writeFileSync(
    join(dir, 'index.html'),
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/main.css">' +
      mount +
      '<script type="module" src="/main.js"></script>'
  );
  writeFileSync(join(dir, 'release.json'), JSON.stringify(release.manifest));
  console.log(name, release.manifestHash, release.files.size);
}
await renderer({ pins, root, tap, output });
