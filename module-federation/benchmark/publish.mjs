// Run only in a disposable checkout at the reviewed commit with a preview-scoped Zephyr token.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { basename, dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { examples, ssr, mixed } from './matrix.mjs';
import { adapterRevision } from './adapters/with-tap.mjs';
import { origin, verifyManifest } from './proof.mjs';

const require = createRequire(new URL('../../scripts/package.json', import.meta.url));
const { getAllAppDeployResults } = require('zephyr-agent');
const root = resolve(import.meta.dirname, '..');
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
const commit = git(root, 'rev-parse', 'HEAD');
const project = process.env.BENCHMARK_PREVIEW_PROJECT;
assert.match(project ?? '', /^benchmark-[a-z0-9-]+$/, 'Use a separate benchmark-* preview project');
assert.equal(git(root, 'status', '--porcelain'), '', 'Use a clean, disposable checkout');
const tap = process.env.WITH_TAP_DIR;
if (tap) {
  assert.equal(git(tap, 'rev-parse', 'HEAD'), adapterRevision);
  assert.equal(git(tap, 'status', '--porcelain', '--untracked-files=no'), '');
}
const index = { commit, examples: {} };
const json = path => JSON.parse(readFileSync(path, 'utf8'));
const run = (cwd, args, env = process.env) =>
  execFileSync('pnpm', args, { cwd, stdio: 'inherit', env });

function wrap(directory, uid, host) {
  const file = readdirSync(directory).find(f =>
    /^(rsbuild|rspack|webpack|vite)\.config\.[jt]s$/.test(f)
  );
  assert(file, 'Missing bundler config in ' + directory);
  const bundler = file.split('.')[0];
  const [pkg, factory] = {
    rsbuild: ['rsbuild-plugin/src/plugin.ts', 'pluginZephyrEdge'],
    rspack: ['packer/src/rspack.ts', 'ZephyrEdgeRspackPlugin'],
    webpack: ['packer/src/webpack.ts', 'ZephyrEdgeWebpackPlugin'],
    vite: ['packer/src/vite.ts', 'zephyrEdgeVitePlugin'],
  }[bundler];
  const adapter = pathToFileURL(join(tap, 'packages/zephyr-edge-' + pkg)).href;
  const path = join(directory, file);
  const original = readFileSync(path, 'utf8');
  const cjs = original.includes('module.exports');
  const backup = join(directory, 'original-' + file);
  writeFileSync(backup, original, { flag: 'wx' });
  const source = cjs
    ? "const base = require('./original-" + file + "');"
    : "import base from './original-" + file + "';";
  const example = basename(dirname(directory));
  const typed = file.endsWith('.ts');
  const params = [adapter, factory, bundler, example, host, uid].map(v => JSON.stringify(v));
  const config = [
    source,
    (cjs ? 'module.exports =' : 'export default') +
      ` async (...args${typed ? ': unknown[]' : ''}) => {`,
    `  const { configure } = await import(process.env.BENCHMARK_ADAPTER${typed ? '!' : ''});`,
    `  return configure(base, args, ${params.join(', ')});`,
    '};',
    '',
  ].join('\n');
  writeFileSync(path, config);
  return {
    adapter: new URL('./adapters/build.mjs', import.meta.url).href,
    restore() {
      writeFileSync(path, original);
      rmSync(backup);
    },
  };
}

async function publish(directory, mode, remoteDependencies = {}, script = 'build') {
  const manifest = json(join(directory, 'package.json'));
  const appName = manifest.name + (script === 'build' ? '' : '-' + mode);
  const file = join(
    directory,
    readdirSync(directory).find(f => /^zephyr\.config\.[jt]s$/.test(f)) ?? 'zephyr.config.cjs'
  );
  const previous = existsSync(file) && readFileSync(file);
  const config = { project, appName, dependencyUrlMode: 'version', remoteDependencies };
  const before = await getAllAppDeployResults();
  const buildId = randomUUID();
  const edge = tap && ['remote', 'classic'].includes(mode);
  const uid = [appName, project, 'zephyrcloudio']
    .map(part => part.replace(/[^a-z0-9]/gi, '-').toLowerCase())
    .join('.');
  const wrapper = edge && wrap(directory, uid, mode === 'classic');
  try {
    writeFileSync(
      file,
      (file.endsWith('.ts') ? 'export default ' : 'module.exports = ') + JSON.stringify(config)
    );
    run(directory, ['run', script], {
      ...process.env,
      ZE_FAIL_BUILD: 'true',
      ZE_ENV: 'benchmark-' + commit,
      ZE_PUBLIC_BENCHMARK_COMMIT: commit,
      ZE_PUBLIC_BENCHMARK_ID: buildId,
      ZE_PUBLIC_BENCHMARK_MODE: mode,
      ...(wrapper && {
        BENCHMARK_ADAPTER: wrapper.adapter,
        BENCHMARK_RELEASE_INPUTS: join(root, '../test-results/benchmark/inputs', buildId + '.json'),
      }),
    });
  } finally {
    if (previous) writeFileSync(file, previous);
    else rmSync(file, { force: true });
    if (wrapper) wrapper.restore();
  }
  const results = await getAllAppDeployResults();
  const fresh = Object.values(results).filter(
    ({ snapshot: s }) =>
      s.application_uid === uid &&
      s.git.commit === commit &&
      before[s.application_uid]?.snapshot.snapshot_id !== s.snapshot_id
  );
  assert.equal(fresh.length, 1, 'Missing fresh preview for ' + appName);
  const [{ snapshot, urls }] = fresh;
  if (edge)
    for (const file of ['ze-edge-graph.json', 'ze-modules.pack']) {
      assert(
        Object.values(snapshot.assets).some(asset => asset.path.endsWith(file)),
        appName + ' missing ' + file
      );
    }
  return {
    url: origin(new URL(urls[0]).origin),
    version: snapshot.version,
    snapshot: snapshot.snapshot_id,
    uid: snapshot.application_uid,
    buildId,
    commit,
  };
}

for (const [name, bundlers] of Object.entries(examples)) {
  const row = (index.examples[name] = {});
  const directory = join(root, name);
  const baseline = join(root, 'baseline', name);
  for (const dir of [baseline, directory]) run(dir, ['install', '--frozen-lockfile']);
  for (const mode of bundlers) {
    row[mode] = await publish(baseline, mode, {}, mode === bundlers[0] ? 'build' : 'build:' + mode);
  }
  const host = join(directory, name === 'react-rsbuild' ? 'consumer' : 'host');
  const remotes = new Map();
  for (const folder of readdirSync(directory)) {
    const dir = join(directory, folder);
    if (dir === host || !existsSync(join(dir, 'package.json'))) continue;
    const pin = await publish(dir, 'remote');
    remotes.set(json(join(dir, 'package.json')).name, pin);
  }
  const dependencies = {};
  if (name === ssr) {
    const { remotes: containers } = await import('../ssr-runtime-remotes/shared/remotes.ts');
    for (const [key, container] of Object.entries(containers)) {
      const folder = key === 'design' ? 'design-system' : key;
      const remote = remotes.get(json(join(directory, folder, 'package.json')).name);
      dependencies[container.name] = remote.uid + '@' + remote.version;
    }
  } else {
    const aliases =
      name === mixed
        ? json(join(host, 'package.json'))['zephyr:dependencies']
        : (
            await import(
              pathToFileURL(
                join(host, name === 'react-webpack' ? 'zephyr.config.js' : 'zephyr.config.ts')
              )
            )
          ).default.remoteDependencies;
    for (const [alias, spec] of Object.entries(aliases)) {
      const remote = remotes.get(spec.split('@workspace:')[0].replace(/^workspace:\*$/, alias));
      assert(remote, 'Unknown alias ' + alias);
      dependencies[alias] = remote.uid + '@' + remote.version;
    }
  }
  row.classic = {
    ...(await publish(host, 'classic', dependencies)),
    remotes: [...remotes.values()],
  };
  if (name === ssr) {
    const { builds } = json(join(host, 'server/zephyr-deployment.json'));
    assert.deepEqual(
      Object.entries(builds)
        .filter(([key]) => key !== 'candidate')
        .map(([, build]) => build.url)
        .sort(),
      row.classic.remotes.map(r => r.url).sort()
    );
  }
  for (const mode of bundlers) await verifyManifest(name, mode, row[mode]);
  for (const remote of row.classic.remotes) await verifyManifest(name, 'remote', remote);
  await verifyManifest(name, 'classic', row.classic);
  writeFileSync('preview-builds.json', JSON.stringify(index, null, 2) + '\n');
}
