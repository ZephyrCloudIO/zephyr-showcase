import aliases from './aliases.cjs';
import { createConfig } from '@nx/angular-rspack';
import type { Configuration } from '@rspack/core';
import { withZephyr } from 'zephyr-rspack-plugin';

const dev = process.env['NODE_ENV'] === 'development';

export default async function config(): Promise<Configuration> {
  const port = 7360;
  const [browser] = await createConfig({
    options: {
      devServer: { port, publicHost: `localhost:${port}`, hmr: false },
      optimization: !dev,
      outputHashing: dev ? 'none' : 'all',
      outputPath: './dist',
      styles: ['./src/shared/store.css'],
    },
  });
  return withZephyr()({
    ...browser,
    resolve: { ...browser.resolve, alias: { ...browser.resolve?.alias, ...aliases } },
    output: {
      ...browser.output,
      publicPath: 'auto',

      module: false,
      scriptType: false,
      chunkFormat: 'array-push',
      chunkLoading: 'jsonp',
    },

    optimization: { ...browser.optimization, runtimeChunk: false },
    module: {
      ...browser.module,
      rules: [
        ...(browser.module?.rules ?? []),
        {
          test: /\.(svg|webp)$/,
          type: 'asset/resource',
          generator: { filename: '[name].[contenthash:8][ext]' },
        },
      ],
    },
  });
}
