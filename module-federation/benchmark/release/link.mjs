import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { angularLinker } from './angular.mjs';
import { ssr, router, mixed, examples } from '../matrix.mjs';

// This step only needs selected packs and the frozen package installation.
export async function linkStore({ tap, cwd, packs, selection }) {
  const { name, host, remotes, group, inspectorEntries } = selection;
  assert(Object.hasOwn(examples, name));
  const { linkRelease } = await import(
    pathToFileURL(join(tap, 'packages/zephyr-edge-packer/src/release.ts'))
  );
  function load(pin) {
    assert.match(pin.sha256, /^[0-9a-f]{64}$/);
    return { ...pin, bytes: readFileSync(join(packs, pin.sha256 + '.pack')) };
  }
  const require = createRequire(join(cwd, 'package.json'));
  const rs = name === 'react-rsbuild',
    web = name === 'react-webpack',
    mix = name === mixed,
    ng = name.startsWith('angular-'),
    server = name === ssr;
  const transforms = [];
  if (!ng && !mix && !server) {
    // Preserve the lazy implementation, not just its wrapper.
    const barrel = require.resolve('zephyr-examples-storefront/react');
    transforms.push({
      name: 'lazy-product',
      setup(build) {
        build.onLoad({ filter: /\/react\/index\.js$/, namespace: 'file' }, ({ path }) => {
          if (path !== barrel) return;
          const source = readFileSync(path, 'utf8');
          const line = "export { default as ProductDetail } from './ProductDetail.js';";
          assert(source.includes(line));
          return { contents: source.replace(line, '') };
        });
        build.onResolve({ filter: /^storefront-product$/ }, () => ({
          path: join(dirname(barrel), 'ProductDetail.js'),
        }));
      },
    });
  }
  if (ng) transforms.push(angularLinker(cwd));
  if (rs || web)
    transforms.push({
      name: 'inspector-metadata',
      setup(build) {
        build.onResolve({ filter: /^release-inspector$/ }, () => ({
          path: 'selected',
          namespace: 'release-inspector',
        }));
        build.onLoad({ filter: /.*/, namespace: 'release-inspector' }, () => ({
          contents: 'export default ' + JSON.stringify(inspectorEntries),
        }));
      },
    });
  const define = ng ? { ngDevMode: 'false', ngJitMode: 'false', ngI18nClosureMode: 'false' } : {};
  return linkRelease({
    finalPackages:
      ng || name === router
        ? []
        : server
          ? [
              'react',
              'react-dom',
              'zephyr-examples-storefront/react',
              'zephyr-examples-storefront/server-catalog',
            ]
          : ['react', 'react-dom'],
    sharedModules: mix || server ? ['shared/components.tsx'] : [],
    host: load(host),
    remotes: remotes.map(load),
    cwd,
    define,
    groups: server ? [] : [group],
    transforms: { id: 'storefront-v1', plugins: transforms },
  });
}
