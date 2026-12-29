import { createRequire } from 'node:module';
import { join, relative } from 'node:path';
import { readFile } from 'node:fs/promises';

import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

export async function angular(cwd, folder) {
  const require = createRequire(join(cwd, 'package.json'));
  const cli = await import(pathToFileURL(require.resolve('@angular/compiler-cli')));
  const ts = require('typescript');
  const config = cli.readConfiguration(join(cwd, folder, 'tsconfig.app.json'));
  const options = { ...config.options, compilationMode: 'full', noEmit: false, sourceMap: false };
  const host = cli.createCompilerHost({ options });
  const output = {};
  host.writeFile = (file, data) => {
    if (!file.endsWith('.js')) return;
    const key = relative(cwd, file);
    assert(!key.startsWith('../'), 'Angular output outside the workspace');
    assert(!Object.hasOwn(output, key), 'Duplicate Angular output ' + key);
    output[key] = data;
  };
  const { diagnostics } = cli.performCompilation({ rootNames: config.rootNames, options, host });
  const errors = diagnostics.filter(e => e.category === ts.DiagnosticCategory.Error);
  assert.equal(errors.length, 0, cli.formatDiagnostics(errors));
  assert(
    Object.values(output).some(code => code.includes('ɵɵdefineComponent')),
    'Angular AOT output missing'
  );
  return output;
}

export function angularLinker(cwd) {
  const require = createRequire(join(cwd, 'package.json'));
  // Use the optimizer from each pinned Angular installation.
  const { JavaScriptTransformer } = require(
    join(
      cwd,
      'node_modules/@angular/build/src/tools/javascript-transformer/javascript-transformer.js'
    )
  );
  const plugin = {
    name: 'angular-linker',
    setup(build) {
      const transformer = new JavaScriptTransformer({
        sourcemap: false,
        advancedOptimizations: true,
        jit: false,
      });
      build.onEnd(() => transformer.close());
      build.onLoad(
        { filter: /\.[cm]?js$/, namespace: 'file' },
        async ({ path }) => {
          // Partial Angular declarations can come from any library.
          if (!/\/@angular\/[^/]+\/fesm[^/]*\//.test(path) &&
              !(await readFile(path, 'utf8')).includes('ɵɵngDeclare')) return;
          const contents = await transformer.transformFile(path, {
            sideEffects: async () => {
              const resolved = await build.resolve(path, { kind: 'import-statement', resolveDir: cwd });
              return resolved.errors.length || resolved.path !== path ? true : resolved.sideEffects;
            },
          });
          return { contents, loader: 'js' };
        }
      );
    },
  };
  return plugin;
}
