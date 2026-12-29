import { routes } from '../journeys/storefront.mjs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { copyFileSync, lstatSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { adapterRevision } from '../adapters/with-tap.mjs';
import { examples, router, ssr } from '../matrix.mjs';
import { origin, validateMatrix } from '../proof.mjs';

const read = path => JSON.parse(readFileSync(path, 'utf8'));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const { values } = parseArgs({
  options: {
    pins: { type: 'string' },
    sites: { type: 'string' },
    output: { type: 'string' },
    versions: { type: 'string' },
  },
});
const { output, versions } = values;
assert(values.pins && values.sites && output, 'Provide --pins, --sites and --output');
const pins = read(values.pins),
  sites = read(values.sites);
validateMatrix(pins, pins.commit, true);
const workers = versions && read(versions);

async function verify(dir, site, manifest) {
  const client = origin(site.immutableUrl);
  const files = [];
  const hashes = {};
  for (const key of readdirSync(dir, { recursive: true }).sort()) {
    const path = join(dir, key);
    const stat = lstatSync(path);
    if (stat.isDirectory()) continue;
    assert(
      stat.isFile() &&
        /^(?:index\.html|release\.json|mf-manifest\.json|zephyr\.svg|[\w-]+\.(?:js|css)|(?:assets|images)\/[\w.-]+\.(?:webp|woff2?|svg))$/.test(
          key
        ),
      key
    );
    hashes[key] = hash(readFileSync(path));
    files.push(key);
  }
  for (const [key, digest] of Object.entries(manifest.files))
    assert.equal(hashes[key], digest, key);
  const pending = [...files];
  async function check() {
    while (pending.length) {
      const key = pending.shift();
      const response = await fetch(client + '/' + key, {
        redirect: 'error',
        signal: AbortSignal.timeout(20000),
      });
      assert.equal(response.status, 200, key);
      let bytes = Buffer.from(await response.arrayBuffer());
      if (key === 'index.html') {
        const uid = site.snapshotId.slice(site.snapshotId.indexOf('.') + 1);
        const injected =
          '<script type="importmap">' +
          JSON.stringify({ imports: { ['env:vars:' + uid]: '/zephyr-manifest.json' } }) +
          '</script>';
        bytes = Buffer.from(bytes.toString().replace(injected, ''));
      }
      assert.equal(hash(bytes), hashes[key], key);
    }
  }
  await Promise.all(Array.from({ length: 5 }, check));
  return { files, manifestHash: hashes['release.json'], client };
}

copyFileSync(join(import.meta.dirname, 'worker.mjs'), join(output, 'worker.mjs'));
for (const name of Object.keys(examples)) {
  const row = pins.examples[name];
  const { classic } = row;
  const site = sites[name];
  assert.equal(site.productionChanged, false);
  const dir = join(output, 'dist', name);
  const release = read(join(dir, 'release.json'));
  const { files, client, manifestHash } = await verify(dir, site, release);
  const product = name === ssr ? read(join(output, 'server-pins.json')).product : undefined;
  if (name === ssr) assert(classic.remotes.some(p => p.url === product));
  const deployment = {
    name,
    client,
    manifestHash,
    revision: adapterRevision,
    files,
    origin: classic.client ?? classic.url,
    product,
    html: readFileSync(join(dir, 'index.html'), 'utf8'),
  };
  if (name === router) {
    deployment.inspector = readFileSync(join(dir, 'mf-manifest.json'), 'utf8');
    deployment.routes = Object.keys(routes).map(path => new URL(path, client).pathname);
  }
  const entry =
    "import {preview} from './worker.mjs';" +
    (name === ssr ? "import {render} from './render.js';" : 'const render=undefined;') +
    'export default preview(' +
    JSON.stringify(deployment) +
    ',render);';
  writeFileSync(join(output, name + '.js'), entry);
  console.log(name, manifestHash, files.length);
  if (workers) {
    const { url, workerVersion } = workers[name];
    row.composed = {
      url,
      workerVersion,
      client,
      buildId: site.buildId,
      snapshot: site.snapshotId,
      version: site.buildId,
      commit: pins.commit,
      manifestHash,
      adapterRevision,
      hostSnapshot: classic.snapshot,
      remoteSnapshots: classic.remotes.map(r => r.snapshot).sort(),
      release,
    };
  }
}
if (workers) {
  validateMatrix(pins, pins.commit);
  writeFileSync(join(output, 'previews.json'), JSON.stringify(pins, null, 2) + '\n', {
    flag: 'wx',
  });
}
