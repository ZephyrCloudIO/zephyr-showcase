import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { clientSources, clientEntry } from './storefront.mjs';
import { optimizeClient } from './link.mjs';

const read = path => JSON.parse(readFileSync(path, 'utf8'));

// Only shared, version-matched application dependencies are available to the
// standalone client. Server-only dependencies stay outside the browser pack.
export function nativePackages(dependencies, shared, version) {
  const names = Object.keys(dependencies).filter(name => Object.hasOwn(shared, name));
  for (const name of names) {
    assert(!name.startsWith('@module-federation/'), 'Federation dependency in control');
    assert.equal(version(name, 'native'), version(name, 'linked'), 'Dependency drift for ' + name);
  }
  return names;
}

// The native client has its own sources. Both links resolve packages from
// the same frozen installation, including transitive dependencies.
export async function compileNative({ tap, cwd, baseline, commit, client = {} }) {
  const git = (...args) => execFileSync('git', args, { cwd: baseline, encoding: 'utf8' }).trim();
  assert.equal(git('rev-parse', 'HEAD'), commit);
  assert.equal(git('status', '--porcelain', '--untracked-files=no', '--', '.'), '');
  const { name, dependencies } = read(join(baseline, 'package.json'));
  const angular = Object.hasOwn(dependencies, '@angular/core');
  const shared = read(join(cwd, 'package.json')).dependencies;
  const version = (pkg, mode) =>
    read(join(mode === 'native' ? baseline : cwd, 'node_modules', pkg, 'package.json')).version;
  const packages = nativePackages(dependencies, shared, version);
  if (angular) {
    for (const pkg of ['typescript', '@angular/compiler-cli', '@angular/build']) {
      assert.equal(version(pkg, 'native'), version(pkg, 'linked'), 'Angular tool drift for ' + pkg);
    }
  }
  const files = git('ls-files', '--', '.').split('\n');
  const sources = await clientSources(baseline, files, '.', angular);
  const { paths } = read(join(baseline, 'paths.json')).compilerOptions;
  const localAliases = Object.fromEntries(
    Object.entries(paths).map(([id, targets]) => {
      assert.equal(targets.length, 1);
      const file = targets[0].replace(/^\.\//, '');
      return [id, angular ? file.replace(/\.ts$/, '.js') : file];
    })
  );
  const entry = clientEntry(sources, 'src/', client);
  const { buildModulePack } = await import(
    pathToFileURL(join(tap, 'packages/zephyr-edge-packer/src/release.ts'))
  );
  const host = await buildModulePack({
    appUid: name,
    snapshot: commit,
    sources,
    entry,
    packages,
    lockfile: readFileSync(join(cwd, 'pnpm-lock.yaml')),
  });
  return optimizeClient({
    tap,
    cwd,
    host,
    remotes: [],
    localAliases,
    angular,
    define: client.define,
  });
}
