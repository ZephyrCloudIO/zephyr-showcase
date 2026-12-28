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
  // Both subtrees are generated. Hosts and bundler configs stay outside them.
  const shared = ['store.css'];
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
