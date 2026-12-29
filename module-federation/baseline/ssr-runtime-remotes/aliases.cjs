const { resolve } = require('node:path');
const { paths } = require('./paths.json').compilerOptions;
module.exports = Object.fromEntries(
  Object.entries(paths).map(([key, [file]]) => [key, resolve(__dirname, file)])
);
