const HtmlWebpackPlugin = require('html-webpack-plugin');
const { withZephyr } = require('zephyr-webpack-plugin');

module.exports = withZephyr()({
  resolve: { alias: require('./aliases.cjs') },
  entry: './src/index.js',
  output: { publicPath: 'auto', clean: true },
  module: {
    rules: [
      { test: /\.(webp|svg|woff2?)$/, type: 'asset/resource' },
      {
        test: /\.js$/,
        exclude: /node_modules/,
        loader: 'esbuild-loader',
        options: { loader: 'jsx', jsx: 'automatic' },
      },
    ],
  },
  plugins: [new HtmlWebpackPlugin({ template: './index.html' })],
});
