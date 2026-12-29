import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { linkStore } from './link.mjs';
import { angular } from './angular.mjs';
import { ssr, router, mixed } from '../matrix.mjs';
import { remotes as ssrRemotes } from '../../ssr-runtime-remotes/shared/remotes.ts';

const roots = [
  'react',
  'react-dom',
  '@tanstack/react-router',
  '@angular/core',
  '@angular/platform-browser',
  '@angular/common',
  'tslib',
  'rxjs',
  'zephyr-examples-storefront',
  '@fontsource/roboto-condensed',
  '@fontsource-variable/inter',
];
const catalog = ['Hero', 'Catalog', 'Campaign'];
const exposed = {
  catalog,
  rspack: catalog,
  product: ['ProductDetail', 'Recommendations'],
  account: ['Account'],
  remote: ['Account'],
  checkout: ['Checkout'],
  webpack: ['Checkout'],
  design: ['v1', 'v2'],
  emerald: ['design'],
  aurora: ['design'],
};
const prefixes = {
  'react-rsbuild': 'rsbuild_',
  'react-webpack': 'remote_',
  [mixed]: 'vite_',
  [router]: 'router_',
  [ssr]: 'ssr_',
  'angular-rspack': 'angular_rspack_',
  'angular-vite': 'angular_vite_',
};

function angularEntry(output, vite) {
  let component = output['app.component.js'];
  if (vite) {
    component = component
      .replace(/import \{ loadRemote \} from .*;/, '')
      .replace(/async function load\(id\) \{[\s\S]*?\n\}/, '')
      .replaceAll(/\bload\((['"]angular_vite_)/g, 'import($1');
    assert(!component.includes('loadRemote'));
  }
  return {
    'host/src/app.component.js': component,
    'host/src/bootstrap.js':
      (vite ? '' : "import '../../shared/store.css';") + output['bootstrap.js'],
  };
}

function inspector(sources, app, rs, mix) {
  const lazy =
    "import { Suspense } from 'react';\nconst Config = lazy(() => import('./Inspector'));";
  const base = dirname(app);
  if (mix) {
    sources[app] = sources[app]
      .replace("import { mfConfig } from './federation';", lazy)
      .replace(
        '<pre>{JSON.stringify(mfConfig, null, 2)}</pre>',
        '<Suspense fallback={null}><Config /></Suspense>'
      );
    sources[base + '/Inspector.tsx'] =
      "import { mfConfig } from './federation'; export default function Config(){return <pre>{JSON.stringify(mfConfig,null,2)}</pre>}";
  } else {
    sources[app] = sources[app]
      .replace("import { Config } from './Config';", lazy)
      .replace(
        'inspector={<Config />}',
        'inspector={<Suspense fallback={null}><Config /></Suspense>}'
      );
    const id = base + '/Config.' + (rs ? 'tsx' : 'js');
    sources[base + '/Inspector.tsx'] =
      sources[id].replace(
        /^import \{ getInstance \} from .*;$/m,
        "import selected from 'release-inspector';const getInstance=()=>({options:{remotes:selected}});"
      ) + '\nexport default Config;';
    delete sources[id];
  }
  assert(sources[app].includes("import('./Inspector')"));
}

// The preview renderer verifies the selected release before it serves the HTML.
// All ten modules are required before hydration. Preserve server-side omissions.
function hydrate(sources) {
  const imports = [],
    containers = [];
  for (const [key, { name, modules }] of Object.entries(ssrRemotes)) {
    for (const mod of modules) imports.push('import ' + mod + " from '" + name + '/' + mod + "';");
    containers.push(
      key + ':info.unavailable.includes("' + key + '")?undefined:{' + modules.join(',') + '}'
    );
  }
  sources['host/src/entry-client.tsx'] = [
    "import {StrictMode} from 'react';import {hydrateRoot} from 'react-dom/client';",
    "import {App} from './App';import {RENDER_INFO_ID} from './render-info';import '../../shared/store.css';",
    'const info=JSON.parse(document.getElementById(RENDER_INFO_ID).textContent);',

    "hydrateRoot(document.getElementById('root'),<StrictMode><App info={info}/></StrictMode>);",
  ].join('\n');
  const app = 'host/src/App.tsx';
  const text = sources[app];
  const start = text.indexOf('<Dialog title="Federation config"');
  const end = text.indexOf('</Dialog>', start) + '</Dialog>'.length;
  assert(start > 0 && end > start);
  sources['host/src/Inspector.tsx'] =
    "import {Dialog} from 'zephyr-examples-storefront/react';import {describeConfig} from './federation';export default function Inspector({info,setConfig}){const browserDemo=false;return (" +
    text.slice(start, end) +
    ');}';
  sources[app] =
    imports.join('\n') +
    (
      text.slice(0, start) +
      '<Suspense fallback={null}><Inspector info={info} setConfig={setConfig}/></Suspense>' +
      text.slice(end)
    )
      .replace('  modules,', '')
      .replace('  browserDemo = false,', '')
      .replace(' browserDemo={browserDemo}', '')
      .replace('} = modules;', '} = {' + containers.join(',') + '};')
      .replace(
        "import { describeConfig, type Modules } from './federation';",
        "import { Suspense, lazy } from 'react';const Inspector=lazy(()=>import('./Inspector'));"
      );
  const key = 'host/src/federation.ts';
  sources[key] =
    "import {names,remotes} from '../../shared/remotes';const HOST_NAME='ssr_runtime_remotes_host';" +
    sources[key].slice(sources[key].indexOf('export function describeConfig'));
  sources['host/src/Release.tsx'] = sources['host/src/Release.tsx'].replace('  browserDemo,', '');
}
export async function compileStore({ tap, root, name, classic, out }) {
  const cwd = join(root, 'module-federation', name);
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
  assert.equal(git('rev-parse', 'HEAD'), classic.commit);
  assert.equal(git('status', '--porcelain', '--untracked-files=no', '--', '.'), '');
  const { buildModulePack } = await import(
    pathToFileURL(join(tap, 'packages/zephyr-edge-packer/src/release.ts'))
  );
  const lockfile = readFileSync(join(cwd, 'pnpm-lock.yaml'));
  const read = f => readFileSync(join(cwd, f), 'utf8');
  const rs = name === 'react-rsbuild',
    web = name === 'react-webpack',
    mix = name === mixed,
    ng = name.startsWith('angular-'),
    server = name === ssr;
  const ext = ng ? 'ts' : web ? 'js' : 'tsx',
    host = rs ? 'consumer' : 'host';
  const aliases = {},
    remotes = [],
    group = [],
    inspectorEntries = [];
  const common = { lockfile, packages: [...roots, 'release-inspector'] };
  mkdirSync(out, { recursive: true });
  const save = async (pin, input) => {
    const pack = await buildModulePack({
      ...common,
      ...input,
      appUid: pin.uid,
      snapshot: pin.snapshot,
    });
    const file = join(out, pack.sha256 + '.pack');
    writeFileSync(file, pack.bytes, { mode: 0o600 });
    return { appUid: pack.appUid, snapshot: pack.snapshot, sha256: pack.sha256 };
  };
  const shared = {};
  for (const f of git('ls-files', '--', 'shared').split('\n')) {
    if (/\.(tsx?|jsx?|css)$/.test(f)) shared[f] = read(f);
    if (/\.(svg|webp)$/.test(f)) shared[f] = readFileSync(join(cwd, f));
  }
  const require = createRequire(join(cwd, 'package.json'));
  const webpack = [];
  if (!ng && !mix && !server) {
    common.packages.push('storefront-product');
  }
  for (const pin of classic.remotes) {
    assert.equal(pin.commit, classic.commit);
    const id = pin.uid.split('.')[0],
      key = id.endsWith('-design-system') ? 'design' : id.split('-').at(-1);
    const alias = prefixes[name] + key;
    const folder =
      {
        emerald: 'provider',
        aurora: 'provider-v2',
        design: mix || server || name === router ? 'design-system' : 'design',
      }[key] ?? key;
    assert.equal(JSON.parse(read(folder + '/package.json')).name.replaceAll('_', '-'), id);
    aliases[alias] = pin.uid;
    if (web) webpack.push(require('./' + folder + '/module-federation.config.js'));
    inspectorEntries.push({
      name: id.replace(/^nl-/, '').replaceAll('-', '_'),
      entry: pin.url + '/remoteEntry.js',
    });
    const sources = {},
      exposes = {};
    if (mix || server) sources['shared/components.tsx'] = shared['shared/components.tsx'];
    if (ng)
      sources['shared/entry.ts'] =
        'export const entry=' +
        JSON.stringify(
          pin.url + (name === 'angular-rspack' ? '/mf-manifest.json' : '/remoteEntry.js')
        ) +
        ';';
    for (const mod of server ? ssrRemotes[key].modules : exposed[key]) {
      const file = folder + '/src/' + mod + '.' + ext;
      exposes[mod] = file;
      sources[file] = read(file);
      if (mod === 'ProductDetail' && !ng && !mix && !server) {
        assert.match(
          sources[file],
          /^export \{ ProductDetail as default \} from 'zephyr-examples-storefront\/react';/
        );
        sources[file] = "export { default } from 'storefront-product';";
      }
      if ((server || mod !== 'ProductDetail') && key !== 'aurora') group.push(alias + '/' + mod);
    }
    remotes.push(
      await save(pin, { exposes, sources, define: server ? { __CARD_BUILD__: '"stable"' } : {} })
    );
  }
  const sources = { ...shared };
  const entry =
    host +
    '/src/' +
    (rs
      ? 'App.tsx'
      : web
        ? 'index.js'
        : server
          ? 'entry-client.tsx'
          : ng
            ? 'bootstrap.js'
            : 'bootstrap.tsx');
  if (ng) {
    const output = await angular(cwd);
    Object.assign(sources, angularEntry(output, name === 'angular-vite'));
  } else {
    for (const f of git('ls-files', '--', host + '/src').split('\n'))
      if (
        /\.(ts|tsx|js)$/.test(f) &&
        !f.endsWith('.d.ts') &&
        !f.includes('entry-server') &&
        !f.endsWith('/server.ts')
      )
        sources[f] = read(f);
    if (server) hydrate(sources);
    else if (name === router) {
      const key = 'host/src/remote.ts';
      sources[key] = sources[key].replace(
        "import { loadRemote } from '@module-federation/runtime';",
        'const loadRemote=id=>({' +
          [...group, 'router_product/ProductDetail']
            .map(k => JSON.stringify(k) + ':()=>import(' + JSON.stringify(k) + ')')
            .join(',') +
          '})[id]();'
      );
    } else {
      if (web)
        sources['federation.js'] =
          'export const host="webpack_store_host",remotes=' +
          JSON.stringify(webpack) +
          ', shared={react:{singleton:true},"react-dom":{singleton:true}};';
      inspector(sources, host + '/src/App.' + ext, rs, mix);
    }
  }
  const hostPack = await save(classic, {
    sources,
    entry,
    remotes: aliases,
    define: server ? { browserDemo: 'false' } : {},
  });
  const selection = { name, host: hostPack, remotes, group, inspectorEntries };
  writeFileSync(join(out, 'selection.json'), JSON.stringify(selection, null, 2), { mode: 0o600 });
  const release = await linkStore({ tap, cwd, packs: out, selection });
  writeFileSync(join(out, 'release.json'), JSON.stringify(release.manifest, null, 2));
  return release;
}
