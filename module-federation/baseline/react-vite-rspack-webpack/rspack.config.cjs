const { HtmlRspackPlugin } = require('@rspack/core');
const { withZephyr } = require('zephyr-rspack-plugin');
const { resolve } = require('node:path');

module.exports = withZephyr()({
  entry: './src/main.tsx',
  output: { path: resolve(__dirname, 'dist/rspack'), publicPath: 'auto', clean: true },
  resolve: { alias: require('./aliases.cjs'), extensions: ['.tsx', '.ts', '.js', '.json'] },
  module: {
    rules: [
      { test: /\.css$/, type: 'css' },
      { test: /\.(webp|svg|woff2?)$/, type: 'asset/resource' },
      {
        test: /\.tsx?$/,
        loader: 'builtin:swc-loader',
        options: {
          jsc: {
            parser: { syntax: 'typescript', tsx: true },
            transform: { react: { runtime: 'automatic' } },
            target: 'es2020',
          },
        },
      },
    ],
  },
  plugins: [new HtmlRspackPlugin({ template: './shell.html' })],
});
