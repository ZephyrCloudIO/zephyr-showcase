// Keep the bundler's local entries in development. Zephyr resolves deployments at build time.
const dev = process.env.NODE_ENV === 'development' || process.env.npm_lifecycle_event === 'dev';

module.exports = {
  remoteDependencies: dev
    ? {}
    : {
        remote_catalog: 'webpack_store_catalog@workspace:*',
        remote_product: 'webpack_store_product@workspace:*',
        remote_checkout: 'webpack_store_checkout@workspace:*',
        remote_account: 'webpack_store_account@workspace:*',
        remote_design: 'webpack_store_design@workspace:*',
      },
};
