import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { angularLinker } from './angular.mjs';

// This step only needs selected packs and the frozen package installation.
export async function linkStore({ tap, cwd, packs, selection }) {
  const { host, remotes, runtime, angular, define, sharedModules, groups } = selection;
  assert.equal(selection.schema, 1, 'Unsupported release selection');
  function load(pin) {
    assert.match(pin.sha256, /^[a-f0-9]{64}$/);
    return { ...pin, bytes: readFileSync(join(packs, pin.sha256 + '.pack')) };
  }
  return optimizeClient({
    tap,
    cwd,
    host: load(host),
    sharedModules,
    groups,
    remotes: remotes.map(load),
    runtime,
    angular,
    define,
  });
}

// Both sides of the controlled comparison must use the same optimizer.
export async function optimizeClient({
  tap,
  cwd,
  host,
  remotes,
  runtime,
  angular,
  define,
  sharedModules,
  localAliases,
  groups,
}) {
  const { linkRelease } = await import(
    pathToFileURL(join(tap, 'packages/zephyr-edge-packer/src/release.ts'))
  );
  return linkRelease({
    poolStaticData: true,
    localAliases,
    sharedModules,
    groups,
    host,
    remotes,
    cwd,
    runtime,
    define,
    ...(angular
      ? {
          define: { ...define, ngDevMode: 'false', ngJitMode: 'false', ngI18nClosureMode: 'false' },
          transforms: { id: 'angular-partial-v2', plugins: [angularLinker(cwd)] },
        }
      : {}),
  });
}
