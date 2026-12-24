import { ModuleFederationPlugin } from '@module-federation/enhanced/rspack';
import { createConfig } from '@nx/angular-rspack';
import type { Configuration } from '@rspack/core';
import { withZephyr } from 'zephyr-rspack-plugin';
import pkg from './package.json' with { type: 'json' };

const dev = process.env['NODE_ENV'] === 'development';

type FederationOptions = ConstructorParameters<typeof ModuleFederationPlugin>[0];

export async function storefront(port: number, app: FederationOptions): Promise<Configuration> {
  const [browser] = await createConfig({
    options: {
      // Without publicHost, each remote connects to the server of the host page and reloads it forever.
      devServer: { port, publicHost: `localhost:${port}`, hmr: false },
      optimization: !dev,
      outputHashing: dev ? 'none' : 'all',
      outputPath: './dist',
      styles: ['../shared/store.css'],
    },
  });
  return withZephyr()({
    ...browser,
    output: {
      ...browser.output,
      publicPath: 'auto',
      // The apps run on one page, so each one needs its own chunk registry.
      uniqueName: app.name,
      // Nx builds ES modules for production, but then the host cannot load its chunks. Use scripts in each mode.
      module: false,
      scriptType: false,
      chunkFormat: 'array-push',
      chunkLoading: 'jsonp',
    },
    // Each remote entry must contain its own runtime.
    optimization: { ...browser.optimization, runtimeChunk: false },
    module: {
      ...browser.module,
      rules: [
        ...(browser.module?.rules ?? []),
        { test: /\.(svg|webp)$/, type: 'asset/resource', generator: { filename: '[name].[contenthash:8][ext]' } },
      ],
    },
    plugins: [
      ...(browser.plugins ?? []),
      new ModuleFederationPlugin({
        ...app,
        dts: false,
        filename: 'remoteEntry.js',
        shareStrategy: 'loaded-first',
        shared: {
          '@angular/common': { singleton: true, strictVersion: true },
          '@angular/core': { singleton: true, strictVersion: true },
          '@angular/platform-browser': { singleton: true, strictVersion: true },
          'zephyr-examples-storefront/angular': {
            singleton: true,
            requiredVersion: pkg.dependencies['zephyr-examples-storefront'],
          },
          rxjs: { singleton: true },
        },
      }),
    ],
  });
}
