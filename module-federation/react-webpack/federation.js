// Webpack, the runtime inspector and browser tests use the same module definitions.
const remotes = [
  require('./catalog/module-federation.config'),
  require('./product/module-federation.config'),
  require('./checkout/module-federation.config'),
  require('./account/module-federation.config'),
  require('./design/module-federation.config'),
];

const host = 'webpack_store_host';

// The host imports each remote by an alias. The alias must not be the name of a Zephyr application:
// Zephyr looks up each import name, also in development, and replaces the local entry if it finds one.
const alias = ({ name }) => name.replace('webpack_store_', 'remote_');

const shared = { react: { singleton: true }, 'react-dom': { singleton: true } };

module.exports = { alias, host, remotes, shared };
