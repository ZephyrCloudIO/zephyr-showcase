import { projectGraphs } from './storefront.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
export async function serverRemotes(dir) {
  const { remotes } = await import(path.join(dir, 'shared/remotes.ts'));
  return remotes;
}

export async function renderer({ pins, root, tap, output }) {
  const esbuild = createRequire(path.join(tap, 'packages/zephyr-edge-packer/package.json'))(
    'esbuild'
  );
  const mf = path.join(root, 'module-federation'),
    dir = mf + '/ssr-runtime-remotes',
    base = mf + '/baseline/ssr-runtime-remotes';
  const deployment = JSON.parse(fs.readFileSync(dir + '/host/server/zephyr-deployment.json'));
  const remotes = await serverRemotes(dir);

  const app = pins.examples['ssr-runtime-remotes'];
  assert.equal(
    execFileSync('git', ['rev-parse', 'HEAD'], { cwd: dir, encoding: 'utf8' }).trim(),
    pins.commit
  );
  execFileSync('git', ['diff', '--exit-code', 'HEAD', '--', dir, base], { cwd: dir });
  assert.equal(app.classic.client, deployment.url);
  const projects = projectGraphs(
    dir,
    execFileSync('git', ['ls-files', '--', '.'], { cwd: dir, encoding: 'utf8' }).trim().split('\n'),
    app.classic.remotes
  );
  const imports = [],
    modules = {};
  for (const [key, { modules: ids }] of Object.entries(remotes)) {
    const { folder } = projects.find(p => p.graph.mfName === remotes[key].name);
    const pin = deployment.builds[key];
    assert(app.classic.remotes.some(r => r.url === pin.url && r.uid === pin.applicationUid));
    const stable = JSON.parse(fs.readFileSync(dir + '/' + folder + '/zephyr-stable.json'));
    assert.equal(stable.url, pin.url);
    modules[key] = {};
    for (const id of ids) {
      imports.push('import ' + id + ' from "./' + folder + '/src/' + id + '.tsx";');
      modules[key][id] = id;
    }
  }
  fs.writeFileSync(
    path.join(output, 'server-pins.json'),
    JSON.stringify({ product: deployment.builds.product.url })
  );
  const templates = {};
  for (const [name, src] of [
    ['native', base],
    ['classic', dir + '/host'],
  ]) {
    const client = name === 'native' ? app.vite.client : app.classic.client;
    const local = fs.readFileSync(src + '/dist/index.html', 'utf8');
    const remote = await fetch(client + '/', { redirect: 'error' });
    assert(remote.ok);
    const online = await remote.text();
    assert.equal(online.replace(/<script type="importmap">.*?<\/script>/g, ''), local);
    templates[name] = local.replace(/(\s(?:src|href)=")\//g, '$1' + client + '/');
  }
  const entry = fs
    .readFileSync(path.join(import.meta.dirname, 'render.tsx.in'), 'utf8')
    .replace('/*imports*/', imports.join('\n'))
    .replace('MODULES', JSON.stringify(modules).replace(/"([a-zA-Z0-9]+)"\s*:\s*"\1"/g, '$1'))
    .replace('TEMPLATES', JSON.stringify(templates))
    .replaceAll('NATIVE_ORIGIN', app.vite.client);
  const req = createRequire(dir + '/host/package.json');
  await esbuild.build({
    stdin: { contents: entry, resolveDir: dir, loader: 'tsx' },
    alias: {
      react: path.dirname(req.resolve('react/package.json')),
      'react-dom': path.dirname(req.resolve('react-dom/package.json')),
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
    outfile: path.join(output, 'render.js'),
  });
}
