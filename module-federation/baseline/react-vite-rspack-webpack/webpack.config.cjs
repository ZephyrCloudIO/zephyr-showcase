const HtmlWebpackPlugin = require('html-webpack-plugin');
const { withZephyr } = require('zephyr-webpack-plugin');
const { resolve } = require('node:path');

module.exports = withZephyr()({
  entry: './src/main.tsx',
  output: { path: resolve(__dirname, 'dist/webpack'), publicPath: 'auto', clean: true },
  resolve: { alias: require('./aliases.cjs'), extensions: ['.tsx', '.ts', '.js', '.json'] },
  module: {
    rules: [
      { test: /\.(webp|svg|woff2?)$/, type: 'asset/resource' },
      { test: /\.css$/, use: ['style-loader', 'css-loader'] },
      {
        test: /\.tsx?$/,
        loader: 'babel-loader',
        options: { configFile: require.resolve('./babel.config.json') },
      },
    ],
  },
  plugins: [new HtmlWebpackPlugin({ template: './shell.html' })],
});
