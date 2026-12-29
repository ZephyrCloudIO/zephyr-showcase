import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { angularLinker } from './angular.mjs';

// This step only needs selected packs and the frozen package installation.
export async function linkStore({ tap, cwd, packs, selection }) {
  const { host, remotes, runtime, angular, define } = selection;
  assert.equal(selection.schema, 1, 'Unsupported release selection');
  const { linkRelease } = await import(
    pathToFileURL(join(tap, 'packages/zephyr-edge-packer/src/release.ts'))
  );
  function load(pin) {
    assert.match(pin.sha256, /^[a-f0-9]{64}$/);
    return { ...pin, bytes: readFileSync(join(packs, pin.sha256 + '.pack')) };
  }
  return linkRelease({
    host: load(host),
    remotes: remotes.map(load),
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
