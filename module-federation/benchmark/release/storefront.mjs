import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, posix } from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { linkStore } from './link.mjs';
import { angular } from './angular.mjs';

const readJSON = file => JSON.parse(readFileSync(file, 'utf8'));
const script = /\.(?:[cm]?js|jsx|tsx?)$/;
function moduleFile(sources, base) {
  const files = Object.keys(sources).filter(
    file => script.test(file) && file.replace(script, '') === base
  );
  assert.equal(files.length, 1, 'Expected one source module at ' + base);
  return files[0];
}

// The caller can select a nested entry and supply styles from its build config.
export function clientEntry(sources, src, { entry, styles = [] }) {
  if (!entry) {
    const base = ['entry-client', 'bootstrap', 'index', 'main'].find(key =>
      Object.keys(sources).some(f => f.replace(script, '') === src + key)
    );
    assert(base, 'Missing client entry in ' + src);
    entry = moduleFile(sources, src + base);
  }
  for (const file of [...styles, entry])
    assert(Object.hasOwn(sources, file), 'Missing client input ' + file);
  if (!styles.length) return entry;
  const wrapper = 'release-entry.js';
  assert(!Object.hasOwn(sources, wrapper), 'Conflicting release entry');
  sources[wrapper] = [...styles, entry]
    .map(file => 'import ' + JSON.stringify('./' + file) + ';')
    .join('');
  return wrapper;
}

// Resolve the actual build records by UID. Neither the folder name nor the
// last component of a package name identifies a federation container.
export function projectGraphs(cwd, files, pins) {
  const locations = new Map();
  for (const file of files.filter(f => /^[^/]+\/package\.json$/.test(f))) {
    const folder = file.split('/')[0];
    for (const output of ['dist', 'dist/browser']) {
      const path = join(cwd, folder, output, 'ze-edge-graph.json');
      if (!existsSync(path)) continue;
      const graph = readJSON(path);
      assert.equal(graph.schemaVersion, 2);
      assert(!locations.has(graph.appUid), 'Duplicate build for ' + graph.appUid);
      locations.set(graph.appUid, { graph, folder, output });
    }
  }
  return pins.map(pin => {
    const location = locations.get(pin.uid);
    assert(location, 'Missing edge graph for ' + pin.uid);
    const { graph, folder, output } = location;
    const dist = join(cwd, folder, output);
    const { zeVars } = readJSON(join(dist, 'zephyr-manifest.json'));
    assert.equal(zeVars.ZE_PUBLIC_BENCHMARK_ID, pin.buildId);
    assert.equal(zeVars.ZE_PUBLIC_BENCHMARK_COMMIT, pin.commit);
    assert.equal(
      createHash('sha256')
        .update(readFileSync(join(dist, 'ze-modules.pack')))
        .digest('hex'),
      graph.packSha256
    );
    return { ...location, pin };
  });
}

export function sourceBindings(record, graph, folder, sources) {
  for (const key of ['mfName', 'appUid', 'packSha256'])
    assert.equal(record[key], graph[key], 'Stale source mapping for ' + graph.appUid);
  assert.deepEqual(Object.keys(record.exposes).sort(), Object.keys(graph.exposes).sort());
  return key => {
    const spec = record.exposes['./' + key];
    assert(spec.startsWith('./'), 'Expected a project-relative expose');
    const path = posix.join(folder, spec);
    return Object.hasOwn(sources, path) ? path : moduleFile(sources, path);
  };
}

export async function clientSources(cwd, files, folder, ng) {
  const sources = {};
  const src = posix.join(folder, 'src') + '/';
  for (const f of files) {
    if (!(f.startsWith(src) || f.startsWith('shared/')) || f.endsWith('.d.ts')) continue;
    if (script.test(f) || f.endsWith('.css') || /\.(?:svg|webp|png|jpe?g|woff2?)$/.test(f))
      sources[f] = readFileSync(join(cwd, f));
  }
  if (ng) {
    const output = await angular(cwd, folder);
    for (const [file, code] of Object.entries(output)) {
      delete sources[file.slice(0, -3) + '.ts'];
      sources[file] = code;
    }
  }
  return sources;
}

export async function compileStore({
  tap,
  root,
  name,
  classic,
  out,
  client = {},
  hydration = [],
  inputs = join(root, 'test-results/benchmark/inputs'),
}) {
  const cwd = join(root, 'module-federation', name);
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
  assert.equal(git('rev-parse', 'HEAD'), classic.commit);
  assert.equal(git('status', '--porcelain', '--untracked-files=no', '--', '.'), '');
  const { buildModulePack, federationBindings, readModulePack, workspaceLeaves } = await import(
    pathToFileURL(join(tap, 'packages/zephyr-edge-packer/src/release.ts'))
  );
  const files = git('ls-files', '--', '.').split('\n');
  const projects = projectGraphs(cwd, files, [classic, ...classic.remotes]);
  const graphs = projects.map(p => p.graph);
  const dependencies = readJSON(join(cwd, 'package.json')).dependencies ?? {};
  const lockfile = readFileSync(join(cwd, 'pnpm-lock.yaml'));
  const ng = Object.hasOwn(dependencies, '@angular/core');
  const runtime = [];
  const releaseDefines = {};
  const pins = [];
  const modules = [];
  mkdirSync(out, { recursive: true });
  for (const { folder, graph, pin, output: dist } of projects) {
    assert.equal(pin.commit, classic.commit);
    const host = pin === classic;
    const pkg = readJSON(join(cwd, folder, 'package.json'));
    const packages = Object.keys({ ...dependencies, ...pkg.dependencies, ...pkg.peerDependencies });
    const src = folder + '/src/';
    const sources = await clientSources(cwd, files, folder, host && ng);
    assert.match(pin.buildId, /^[a-f0-9-]+$/i);
    const record = readJSON(join(inputs, pin.buildId + '.json'));
    const bindings = federationBindings(
      graph,
      graphs,
      sourceBindings(record, graph, folder, sources)
    );
    const define = {};
    let entry;
    if (host) {
      entry = clientEntry(sources, src, client);
      // This CommonJS configuration exports inspector data and build-only functions.
      if (files.includes('federation.js')) {
        const metadata = createRequire(join(cwd, 'package.json'))('./federation.js');
        sources['federation.js'] = Object.entries(metadata)
          .filter(([, v]) => typeof v !== 'function')
          .map(([key, v]) => 'export const ' + key + '=' + JSON.stringify(v) + ';')
          .join('\n');
      }
      const deployment = join(cwd, folder, 'server/zephyr-deployment.json');
      if (existsSync(deployment)) {
        const { builds } = readJSON(deployment);
        const selected = Object.fromEntries(
          Object.entries(builds).filter(([, b]) =>
            classic.remotes.some(p => p.uid === b.applicationUid && p.url === b.url)
          )
        );
        assert.equal(Object.keys(selected).length, classic.remotes.length);
        releaseDefines.__BUILDS__ = JSON.stringify(selected);
        releaseDefines.__CARD_BUILD__ = '"stable"';
      }
    } else {
      const manifest = existsSync(join(cwd, folder, dist, 'mf-manifest.json'));
      const url = pin.url + (manifest ? '/mf-manifest.json' : '/remoteEntry.js');
      runtime.push({ appUid: graph.appUid, mfName: graph.mfName, entry: url });
      define.__webpack_public_path__ = JSON.stringify(pin.url + '/');
      define['import.meta.url'] = JSON.stringify(url);
    }
    const pack = await buildModulePack({
      ...bindings,
      entry,
      packages,
      lockfile,
      snapshot: pin.snapshot,
      sources,
      define,
    });
    writeFileSync(join(out, pack.sha256 + '.pack'), pack.bytes, { mode: 0o600 });
    modules.push(readModulePack(pack));
    pins.push({ appUid: pack.appUid, snapshot: pack.snapshot, sha256: pack.sha256 });
  }
  const [host, ...remotes] = pins;
  const sharedModules = workspaceLeaves(
    modules,
    files.filter(f => f.startsWith('shared/'))
  );
  const groups = hydrationGroups(graphs[0].remotes, hydration);
  const selection = {
    schema: 1,
    host,
    remotes,
    runtime,
    angular: ng,
    define: releaseDefines,
    sharedModules,
    groups,
  };
  writeFileSync(join(out, 'selection.json'), JSON.stringify(selection, null, 2), { mode: 0o600 });
  const release = await linkStore({ tap, cwd, packs: out, selection });
  writeFileSync(join(out, 'release.json'), JSON.stringify(release.manifest, null, 2));
  return release;
}

// A renderer can require a set of exports together before hydration.
// Keep independent containers in separate chunks for failure isolation.
export function hydrationGroups(aliases, hydration) {
  return hydration.flatMap(({ name, modules }) => {
    const matches = Object.keys(aliases).filter(key => aliases[key] === name);
    assert.equal(matches.length, 1, 'Expected one hydration alias for ' + name);
    return modules.length > 1 ? [modules.map(id => matches[0] + '/' + id)] : [];
  });
}
