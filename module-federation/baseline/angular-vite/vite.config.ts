import aliases from './aliases.cjs';
import angular from '@analogjs/vite-plugin-angular';
import linker from '@angular/compiler-cli/linker/babel';
import { transformAsync } from '@babel/core';
import { defineConfig } from 'vite';
import { withZephyr } from 'vite-plugin-zephyr';

const port = 7370;
export default defineConfig({
  resolve: { alias: aliases },
  plugins: [
    angular(),
    // Analog links fesm bundles. The storefront ships partial Angular declarations in dist/angular.
    {
      name: 'link-storefront',
      apply: 'build',
      transform: {
        filter: { id: /zephyr-examples-storefront\/dist\/angular\/.*\.js$/, code: /ɵɵngDeclare/ },
        async handler(code, filename) {
          const result = await transformAsync(code, {
            filename,
            plugins: [linker],
            sourceMaps: true,
          });
          return result?.code ? { code: result.code, map: JSON.stringify(result.map) } : null;
        },
      },
    },
    withZephyr(),
  ],
  server: { port, strictPort: true, origin: 'http://localhost:' + port },
});
