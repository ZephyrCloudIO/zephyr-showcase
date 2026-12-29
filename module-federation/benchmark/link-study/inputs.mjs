// A diagnostic control. Build from the federated sources at the measured revision.
// These fixture-specific resolutions do not consume deployed module packs.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, symlinkSync } from 'node:fs';
import { join, dirname } from 'node:path';

export function prepare(root, matrix, name, dir, transformSync) {
  const work = join(root, 'module-federation');
  const git = (...args) => execFileSync('git', args, { cwd: root, maxBuffer: 16e6 });
  const sha = (data) => createHash('sha256').update(data).digest('hex');
  const put = (file, data) => {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, data);
  };
  const mixed = name.includes('vite'),
    rs = name.endsWith('rsbuild'),
    ext = name === 'react-webpack' ? 'js' : 'tsx';
  const baseline = join(work, 'baseline', name),
    host = rs ? 'consumer' : 'host';
  mkdirSync(dir, { recursive: true });
  const row = matrix.examples[name].classic;
  const inputs = {};
  const source = (path) => {
    const filename = 'module-federation/' + name + '/' + path;
    const buf = git('show', matrix.commit + ':' + filename);
    inputs[path] = sha(buf);
    return buf;
  };
  // Resolve installed packages from the frozen toolchain. Read application files from Git.
  for (const file of ['package.json', 'tsconfig.json']) {
    put(
      join(dir, file),
      git('show', matrix.commit + ':module-federation/baseline/' + name + '/' + file),
    );
  }
  symlinkSync(join(baseline, 'node_modules'), join(dir, 'node_modules'));
  const src = join(dir, 'src');
  const write = (path, body) => put(join(src, path), body);
  for (const f of git(
    'ls-tree',
    '-r',
    '--name-only',
    matrix.commit,
    '--',
    'module-federation/' + name + '/shared',
  )
    .toString()
    .trim()
    .split('\n')) {
    const path = f.slice(('module-federation/' + name + '/').length);
    write(path, source(path));
  }
  // Frozen declarations for the three fixtures. Compile each remote without loading the host.
  const exposes = {};
  const catalog = ['Hero', 'Catalog', 'Campaign'];
  const definitions = {
    catalog,
    rspack: catalog,
    product: ['ProductDetail', 'Recommendations'],
    remote: ['Account'],
    account: ['Account'],
    checkout: ['Checkout'],
    webpack: ['Checkout'],
    design: ['v1', 'v2'],
    emerald: ['design'],
    aurora: ['design'],
  };
  const prefix = rs ? 'rsbuild_' : mixed ? 'vite_' : 'remote_';
  for (const remote of row.remotes) {
    assert.equal(remote.commit, matrix.commit);
    const id = remote.uid.split('.')[0];
    const alias = id.split('-').at(-1);
    const folder =
      { emerald: 'provider', aurora: 'provider-v2', design: mixed ? 'design-system' : 'design' }[
        alias
      ] ?? alias;
    const pkg = JSON.parse(source(folder + '/package.json'));
    assert.equal(id, pkg.name.replaceAll('_', '-'));
    for (const expose of definitions[alias]) {
      const key = prefix + alias + '/' + expose;
      const base = folder + '/src/' + expose;
      const path = base + '.' + ext;
      const body = source(path);
      const { code } = transformSync(body, {
        loader: ext === 'js' ? 'jsx' : 'tsx',
        jsx: 'automatic',
        target: 'es2022',
      });
      const module = base + '.js';
      assert(!Object.hasOwn(exposes, key));
      exposes[key] = {
        snapshot: remote.snapshot,
        uid: remote.uid,
        path,
        module,
        sha256: sha(code),
      };
      write(module, code);
    }
  }
  const appPath = host + '/src/App.' + ext;
  let app = source(appPath).toString();
  assert.equal(Object.keys(exposes).length, 9);
  assert.equal(new Set(Object.values(exposes).map((r) => r.uid)).size, row.remotes.length);
  const lazy =
    "import { Suspense } from 'react';\nconst Config = lazy(() => import('./Inspector'));";
  if (mixed) {
    // No runtime registrations are needed after the host has resolved every literal import.
    for (const f of ['Remote.tsx', 'limit.ts', 'federation.ts', 'bootstrap.tsx'])
      write(host + '/src/' + f, source(host + '/src/' + f));
    write('main.tsx', "import './host/src/bootstrap';");
    app = app
      .replace("import { mfConfig } from './federation';", lazy)
      .replace(
        '<pre>{JSON.stringify(mfConfig, null, 2)}</pre>',
        '<Suspense fallback={null}><Config /></Suspense>',
      );
    write(
      'host/src/Inspector.tsx',
      "import { mfConfig } from './federation';export default function Inspector(){return <pre>{JSON.stringify(mfConfig,null,2)}</pre>}",
    );
  } else {
    app = app
      .replace("import { Config } from './Config';", lazy)
      .replace(
        'inspector={<Config />}',
        'inspector={<Suspense fallback={null}><Config /></Suspense>}',
      );
    const remotes = row.remotes.map((r) => ({
      name: r.uid.split('.')[0].replace(/^nl-/, '').replaceAll('-', '_'),
      entry: r.url + '/remoteEntry.js',
    }));
    const cfg = source(host + '/src/Config.' + ext)
      .toString()
      .replace(
        /^import \{ getInstance \} from .*;$/m,
        'const getInstance=()=>({options:{remotes:' + JSON.stringify(remotes) + '}});',
      );
    assert(!cfg.includes('@module-federation'));
    write(host + '/src/Inspector.' + ext, cfg + '\nexport default Config;');
    if (rs) write('index.tsx', "import './consumer/src/App';");
    else {
      write('index.js', "import './host/src/index';");
      write('host/src/index.js', source('host/src/index.js'));
      write('federation.js', source('federation.js'));
      for (const key of ['catalog', 'design', 'product', 'account', 'checkout']) {
        const path = key + '/module-federation.config.js';
        write(path, source(path));
      }
    }
  }
  write(appPath, app);
  return { host: row.snapshot, sources: inputs, exposes };
}
