import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join, basename } from 'node:path';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
export async function emit({
  cwd,
  mode,
  entry,
  buildEdgeArtifacts,
  rolldown,
  exposes,
  transformSync,
  stage,
}) {
  const files = new Map(),
    eager = new Set();
  const resolved = new Set();
  const pack = await buildEdgeArtifacts({
    name: 'study',
    role: 'host',
    cwd,
    entry,
    esbuild(options) {
      if (!options.stdin?.contents.includes(entry)) return options;
      if (exposes)
        options.plugins.unshift({
          name: 'resolve-pinned-exposes',
          setup(build) {
            build.onResolve({ filter: /^(?:rsbuild|remote|vite)_/ }, ({ path: key, kind }) => {
              assert.equal(kind, 'dynamic-import');
              const artifact = exposes[key];
              assert(artifact, key);
              const path = join(cwd, 'src', artifact.module);
              assert.equal(
                createHash('sha256').update(readFileSync(path)).digest('hex'),
                artifact.sha256,
              );
              resolved.add(key);
              return { path };
            });
          },
        });
      // Keep the heavy product view behind the actual import, including in the control.
      if (mode !== 'vite') {
        const barrel = createRequire(join(cwd, 'package.json')).resolve(
          'zephyr-examples-storefront/react',
        );
        const source = readFileSync(barrel, 'utf8');
        assert(source.includes("export { default as ProductDetail } from './ProductDetail.js';"));
        options.plugins.unshift({
          name: 'preserve-lazy-reexport',
          setup(build) {
            build.onLoad({ filter: /\/react\/index\.js$/ }, ({ path }) => {
              if (path === barrel)
                return {
                  contents: source.replace(
                    "export { default as ProductDetail } from './ProductDetail.js';",
                    '',
                  ),
                  resolveDir: dirname(barrel),
                };
            });
            build.onLoad({ filter: /\/ProductDetail\.(?:tsx|js)$/ }, ({ path }) => {
              if (path.includes('/node_modules/')) return;
              assert.match(
                readFileSync(path, 'utf8').trim(),
                /^export \{ ProductDetail as default \} from ['"]zephyr-examples-storefront\/react['"];$/,
              );
              return {
                contents: "export {default} from './ProductDetail.js';",
                resolveDir: dirname(barrel),
              };
            });
          },
        });
      }
      options.plugins.push({
        name: 'measure-native-esm',
        setup(build) {
          build.onEnd((result) => {
            const outputs = result.metafile.outputs;
            function visit(id) {
              const k = '/' + basename(id);
              if (eager.has(k)) return;
              eager.add(k);
              for (const dep of outputs[id].imports)
                if (dep.kind === 'import-statement' && !dep.external) visit(dep.path);
            }
            visit(Object.keys(outputs).find((f) => f.endsWith('/stdin.js')));
            for (const f of result.outputFiles ?? []) files.set('/' + basename(f.path), f.contents);
          });
        },
      });
      // Capture ESM before conversion to the factory format. Minify after linking.
      options.minify = stage === 'esbuild';
      options.stdin.contents = 'import ' + JSON.stringify(entry) + ';';
      return options;
    },
  });
  if (exposes) assert.deepEqual([...resolved].sort(), Object.keys(exposes).sort());
  for (const [file, bytes] of pack.files)
    if (!file.endsWith('.pack') && !file.endsWith('.json')) files.set('/' + file, bytes);
  assert(files.has('/stdin.js'));

  if (stage !== 'esbuild') await link(files, eager, mode, rolldown, stage === 'grouped');
  const sheet = files.get('/stdin.css');
  assert(sheet);
  files.set(
    '/stdin.css',
    transformSync(sheet, { loader: 'css', minify: true, legalComments: 'none' }).code,
  );
  const css = '<link rel="stylesheet" href="/stdin.css">';
  files.set(
    '/',
    '<!doctype html><meta charset="utf-8">' +
      css +
      '<div id="root"></div><script type="module" src="/stdin.js"></script>',
  );
  return files;
}

async function link(files, eager, mode, rolldown, group) {
  // Only put code reachable via static imports into the host group.
  // The storefront group is an explicit first-screen policy for these fixtures.
  const bundle = await rolldown({
    input: '/stdin.js',
    preserveEntrySignatures: 'allow-extension',
    plugins: [
      {
        name: 'zephyr-memory',
        resolveId(id) {
          const path = '/' + basename(id);
          assert(files.has(path), path);
          return path;
        },
        load(id) {
          return Buffer.from(files.get(id)).toString();
        },
      },
    ],
  });
  try {
    const { output } = await bundle.generate({
      format: 'esm',
      minify: true,
      entryFileNames: 'stdin.js',
      chunkFileNames: '[hash].js',
      codeSplitting: group
        ? {
            groups: [
              { name: 'host', test: (id) => eager.has(id), includeDependenciesRecursively: false },
              {
                name: 'storefront',
                test:
                  mode === 'rsbuild'
                    ? /^\/(?:Hero|Catalog|Campaign|Checkout|Account|Recommendations)-/
                    : /^\/(?:Hero|Catalog|Campaign|Checkout|Account|Recommendations|v1|v2)-/,
                includeDependenciesRecursively: false,
              },
            ],
          }
        : true,
    });
    for (const path of files.keys()) if (path.endsWith('.js')) files.delete(path);
    for (const item of output) {
      if (item.type === 'chunk') files.set('/' + item.fileName, item.code);
    }
  } finally {
    await bundle.close();
  }
}
