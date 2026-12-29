import { createRequire } from 'node:module';
import { join, basename } from 'node:path';

import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

export async function angular(cwd) {
  const require = createRequire(join(cwd, 'package.json'));
  const cli = await import(pathToFileURL(require.resolve('@angular/compiler-cli')));
  const ts = require('typescript');
  const config = cli.readConfiguration(join(cwd, 'host/tsconfig.app.json'));
  const options = { ...config.options, compilationMode: 'full', noEmit: false, sourceMap: false };
  const host = cli.createCompilerHost({ options });
  const output = {};
  host.writeFile = (file, data) => {
    if (file.endsWith('.js')) output[basename(file)] = data;
  };
  const { diagnostics } = cli.performCompilation({ rootNames: config.rootNames, options, host });
  const errors = diagnostics.filter(e => e.category === ts.DiagnosticCategory.Error);
  assert.equal(errors.length, 0, cli.formatDiagnostics(errors));
  assert(output['app.component.js']?.includes('ɵɵdefineComponent'), 'Angular AOT output missing');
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
        {
          filter:
            /\/(?:@angular\/[^/]+\/fesm[^/]*|zephyr-examples-storefront\/dist\/angular)\/.*\.[cm]?js$/,
          namespace: 'file',
        },
        async ({ path }) => {
          const contents = await transformer.transformFile(path, {
            sideEffects: async () => false,
          });
          return { contents, loader: 'js' };
        }
      );
    },
  };
  return plugin;
}
