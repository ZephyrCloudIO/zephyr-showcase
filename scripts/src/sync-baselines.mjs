import { existsSync, globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadAll } from 'js-yaml';
import { examples, mixed, router, ssr } from '../../module-federation/benchmark/matrix.mjs';

const root = fileURLToPath(new URL('../../module-federation/', import.meta.url));
const check = process.argv.includes('--check');
const views = {
  account: ['Account'],
  catalog: ['Hero', 'Catalog', 'Campaign'],
  checkout: ['Checkout'],
  product: ['ProductDetail', 'Recommendations'],
  design: ['v1', 'v2'],
};

function fail(message) {
  console.error(message);
  process.exitCode = 1;
}

for (const name of Object.keys(examples)) {
  const source = join(root, name);
  const base = join(root, 'baseline', name);
  const files = new Map();
  const aliases =
    name === mixed
      ? { catalog: 'rspack', checkout: 'webpack', account: 'remote', design: 'design-system' }
      : name === router || name === ssr
        ? { design: 'design-system' }
        : {};
  const ext = name.startsWith('angular') ? 'ts' : name === 'react-webpack' ? 'js' : 'tsx';

  for (const [feature, names] of Object.entries(views)) {
    const entries = name === ssr && feature === 'product' ? [...names, 'ProductCard'] : names;
    for (const view of entries) {
      const provider = feature === 'design' && name === 'react-rsbuild';
      const folder = provider
        ? view === 'v1'
          ? 'provider'
          : 'provider-v2'
        : (aliases[feature] ?? feature);
      files.set(
        `features/${feature}/${view}.${ext}`,
        `${folder}/src/${provider ? 'design' : view}.${ext}`
      );
    }
  }
  // Copy host behavior and shared modules. Only delivery adapters differ.
  const shared = ['store.css'];
  const prefix = {
    'angular-rspack': 'angular_rspack',
    'angular-vite': 'angular_vite',
    'react-rsbuild': 'rsbuild',
    'react-webpack': 'remote',
    [mixed]: 'vite',
    [router]: 'router',
    [ssr]: 'ssr',
  }[name];
  const paths = {};
  for (const file of files.keys()) {
    const [, feature, view] = file.split('/');
    let key = prefix + '_' + feature + '/' + view.split('.')[0];
    if (name === mixed)
      key =
        'vite_' +
        (feature === 'design' ? 'design' : (aliases[feature] ?? feature)) +
        '/' +
        view.split('.')[0];
    if (name === 'react-rsbuild' && feature === 'design')
      key = 'rsbuild_' + (view.startsWith('v1.') ? 'emerald' : 'aurora') + '/design';
    paths[key] = ['./src/' + file];
  }
  const write = (to, content) => {
    const path = join(base, to);
    if (existsSync(path) && readFileSync(path, 'utf8') === content) return;
    if (check) fail(name + ': stale ' + to + '. Run pnpm -C scripts sync-baselines');
    else {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, content);
    }
  };
  write('paths.json', JSON.stringify({ compilerOptions: { paths } }, null, 2) + '\n');
  write(
    'aliases.cjs',
    `const { resolve } = require('node:path');
const { paths } = require('./paths.json').compilerOptions;
module.exports = Object.fromEntries(
  Object.entries(paths).map(([key, [file]]) => [key, resolve(__dirname, file)])
);
`
  );
  const host = name === 'react-rsbuild' ? 'consumer' : 'host';
  const readHost = file =>
    readFileSync(join(source, host, 'src', file), 'utf8').replaceAll('../../shared/', './shared/');
  const hosts = {
    'react-rsbuild': ['App.tsx'],
    'react-webpack': ['App.js', 'index.js'],
    'angular-rspack': ['app.component.ts'],
    'angular-vite': ['app.component.ts'],
    [mixed]: ['App.tsx', 'Remote.tsx', 'limit.ts'],
    [router]: ['App.tsx', 'bootstrap.tsx'],
    [ssr]: [
      'App.tsx',
      'Release.tsx',
      'Remote.tsx',
      'render-info.ts',
      'rollout.ts',
      'entry-client.tsx',
    ],
  };
  for (const file of hosts[name]) {
    let body = readHost(file);
    if (name === 'angular-vite')
      body = body.replace("'@module-federation/runtime'", "'./delivery'");
    if (name === mixed) body = body.replace('Development entries', 'Local modules');
    if (name === ssr && file === 'entry-client.tsx') {
      body = body
        .replace('import { fixedOrigins, names, type RemoteName }', 'import { names }')
        .replace(/import \{ cohortFor.*;/, "import { localInfo } from './local-info';")
        .replace(/declare const __BUILDS__[\s\S]*?async function start/, 'async function start')
        .replace(' : browserInfo();', " : localInfo(location.origin, 'Browser only');");
    }
    if (name === ssr && file === 'App.tsx') body = body.replace("'Fastify SSR'", 'info.runtime');
    write('src/' + (file === 'bootstrap.tsx' ? 'index.tsx' : file), body);
  }
  const specs = Object.keys(paths);
  if (name === 'react-rsbuild') {
    write('src/index.ts', readHost('index.ts'));
    write(
      'src/Config.tsx',
      readHost('Config.tsx')
        .replace("'@module-federation/runtime'", "'./delivery'")
        .replace(
          /const entry = \/\^https[\s\S]*?Unavailable';/,
          "const entry = url || 'Unavailable';"
        )
        .replace(
          "{import.meta.env.DEV ? 'Development entries' : 'Zephyr deployments'}",
          'Local modules'
        )
    );
    shared.push('standalone.tsx', 'contracts.ts', 'federation.ts');
  }
  if (name === 'react-webpack') {
    write(
      'src/Config.js',
      readHost('Config.js')
        .replace("'@module-federation/enhanced/runtime'", "'./delivery'")
        .replace("'../../federation'", "'./delivery'")
        .replace(
          "{process.env.NODE_ENV === 'development' ? 'Development entries' : 'Zephyr deployments'}",
          'Local modules'
        )
    );
  }
  if (name === router) {
    write(
      'src/remote.ts',
      readHost('remote.ts')
        .replace("import { loadRemote } from '@module-federation/runtime';\n\n", '')
        .split('// Rspack caches')[0] +
        `// Retry the original local split point after a rejected chunk request.
export function retryable<T>(_id: string, first: () => Promise<T>) {
  return () => withLimit(first());
}
`
    );
    write(
      'src/FederationConfig.tsx',
      readHost('FederationConfig.tsx')
        .replace(
          "fetch('/mf-manifest.json')\n      .then(response => (response.ok ? response.json() : null))",
          "import('./delivery').then(module => module.manifest())"
        )
        .replace(
          '<a href="/mf-manifest.json">{window.location.origin}/mf-manifest.json</a>',
          '<span>Local modules</span>'
        )
        .replace('<a href={entry}>{entry}</a>', '<code>{entry}</code>')
    );
  }
  if (name === mixed || name === router || name === 'react-webpack' || name === 'react-rsbuild') {
    write(
      'src/local-modules.' + (ext === 'js' ? 'js' : 'ts'),
      'export const localModules = ' +
        JSON.stringify(Object.fromEntries(specs.map(key => [key, paths[key][0]])), null, 2) +
        ';\n'
    );
  }
  if (name === 'angular-vite' || name === ssr) {
    write(
      'src/loaders.ts',
      'export const loaders: Record<string, () => Promise<unknown>> = {\n' +
        specs.map(key => "  '" + key + "': () => import('" + key + "'),").join('\n') +
        '\n};\n'
    );
  }
  if (name === ssr) {
    shared.push('remotes.ts');
    write(
      'server/modules.ts',
      specs
        .map(key => {
          const id = key.split('/')[1];
          return 'import ' + id + " from '." + paths[key][0].replace(/\.tsx$/, '') + "';";
        })
        .join('\n') +
        '\n\nexport const modules = {\n' +
        Object.entries(views)
          .map(
            ([key, ids]) =>
              '  ' +
              key +
              ': { ' +
              [...ids, ...(key === 'product' ? ['ProductCard'] : [])].join(', ') +
              ' },'
          )
          .join('\n') +
        '\n};\n'
    );
    const original = readHost('federation.ts');
    write(
      'src/federation.ts',
      original
        .slice(original.indexOf('import type {\n'), original.indexOf('/** Name of this host'))
        .replace(/import type \{ RenderInfo .*\nimport \{ names.*\n/, '')
        .replace("import React from 'react';\nimport ReactDOM from 'react-dom';\n", '') +
        "export { createStoreRuntime, loadContainer, describeConfig } from './delivery';\n\n" +
        "const LOAD_TIMEOUT_MS = 10_000;\n\n" +
        original.slice(
          original.indexOf('/** Rejects'),
          original.indexOf('export function describeConfig')
        ).trimEnd() + '\n'
    );
  }
  if (name === mixed)
    shared.push(
      'cart.ts',
      'channels.ts',
      'components.tsx',
      'contracts.ts',
      'images.ts',
      'products.ts',
      'zephyr.svg',
      ...globSync('images/*', { cwd: join(source, 'shared') })
    );
  if (name === ssr) shared.push('components.tsx', 'contracts.ts');
  if (name === router) shared.push('router.tsx', 'mount.tsx', 'Remote.tsx');
  for (const file of shared) files.set('shared/' + file, 'shared/' + file);
  const src = join(base, 'src');
  for (const [to, from] of files) {
    const content = readFileSync(join(source, from));
    const path = join(src, to);
    if (existsSync(path) && readFileSync(path).equals(content)) continue;
    if (check) fail(`${name}: stale ${to}. Run pnpm -C scripts sync-baselines`);
    else {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, content);
    }
  }
  for (const file of globSync('{features,shared}/**/*', { cwd: src, withFileTypes: true })) {
    if (!file.isFile()) continue;
    const path = join(file.parentPath, file.name);
    if (name.startsWith('angular-') && path === join(src, 'shared', 'entry.ts')) continue;
    if (files.has(path.slice(src.length + 1).replaceAll('\\', '/'))) continue;
    if (check) fail(`${name}: obsolete ${path}`);
    else rmSync(path);
  }

  const lock = dir => loadAll(readFileSync(join(dir, 'pnpm-lock.yaml'), 'utf8')).at(-1).importers;
  const baseline = lock(base)['.'];
  const versions = importer => ({ ...importer.devDependencies, ...importer.dependencies });
  const expected = versions(baseline);
  for (const dep of Object.keys(expected)) {
    if (dep.startsWith('@module-federation/')) fail(`${name}: unexpected dependency ${dep}`);
  }
  for (const [part, importer] of Object.entries(lock(source))) {
    for (const [dep, pin] of Object.entries(versions(importer))) {
      if (dep.startsWith('@module-federation/') || pin.version.startsWith('link:')) continue;
      if (!expected[dep] && !importer.dependencies?.[dep]) continue;
      if (
        expected[dep]?.specifier !== pin.specifier ||
        expected[dep]?.version.split('(')[0] !== pin.version.split('(')[0]
      ) {
        fail(`${name}: match ${part} dependency ${dep} (${pin.version.split('(')[0]})`);
      }
    }
  }
}
