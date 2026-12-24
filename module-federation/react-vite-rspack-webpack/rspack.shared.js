const { ModuleFederationPlugin } = require('@module-federation/enhanced/rspack');
const { HtmlRspackPlugin } = require('@rspack/core');
const { withZephyr } = require('zephyr-rspack-plugin');

// Each remote has its own entry, port, federation container and Zephyr application.
module.exports = (context, name, port, exposes) =>
  withZephyr()({
    context,
    entry: './src/index.ts',
    output: { uniqueName: name, publicPath: 'auto' },
    devServer: { port, headers: { 'Access-Control-Allow-Origin': '*' } },
    lazyCompilation: false,
    resolve: { extensions: ['.js', '.jsx', '.ts', '.tsx', '.json'] },
    module: {
      rules: [
        { test: /\.css$/, type: 'css' },
        { test: /\.(webp|svg|woff2?)$/, type: 'asset/resource' },
        {
          test: /\.tsx?$/,
          exclude: /node_modules/,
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
    plugins: [
      // The plugin in @rspack/core does not set FEDERATION_HAS_EXPOSES, so it reads the value of the Vite host.
      new ModuleFederationPlugin({
        name,
        filename: 'remoteEntry.js',
        exposes,
        shared: { react: { singleton: true }, 'react-dom': { singleton: true } },
        dts: false,
      }),
      new HtmlRspackPlugin({ template: '../shared/remote.html' }),
    ],
  });
