import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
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

// The saved renderer still owns the federated page. Render the current standalone
// sources separately so a historic server cannot supply stale hydration props.
export async function replayRenderer({ tap, baseline, out }) {
  const esbuild = createRequire(join(tap, 'packages/zephyr-edge-packer/package.json'))('esbuild');
  await esbuild.build({
    stdin: {
      contents: `
        import { renderToString } from 'react-dom/server.browser';
        import { App } from './src/App';
        import { modules } from './server/modules';
        import { localInfo } from './src/local-info';
        import { RENDER_INFO_ID } from './src/render-info';
        export function render() {
          const info = localInfo('http://127.0.0.1', 'Cloudflare Workers');
          const markup = renderToString(<App modules={modules} info={info} />);
          const data = JSON.stringify(info).replace(/</g, '\\\\u003c');
          return new Response('<body><div id="root">' + markup + '</div><script id="' +
            RENDER_INFO_ID + '" type="application/json">' + data + '</script></body>');
        }`,
      loader: 'tsx',
      resolveDir: baseline,
    },
    bundle: true,
    format: 'esm',
    platform: 'browser',
    jsx: 'automatic',
    minify: true,
    define: {
      __CARD_BUILD__: '"stable"',
      'process.env.NODE_ENV': '"production"',
      'import.meta.env.DEV': 'false',
      ENV_TARGET: '"web"',
    },
    outfile: join(out, 'native-replay.mjs'),
  });
}
