// Keep the bundler's local entries in development. Zephyr resolves deployments at build time.
const dev =
  process.env['NODE_ENV'] === 'development' || process.env['npm_lifecycle_event'] === 'dev';

export default {
  remoteDependencies: dev
    ? {}
    : {
        angular_rspack_catalog: 'workspace:*',
        angular_rspack_product: 'workspace:*',
        angular_rspack_checkout: 'workspace:*',
        angular_rspack_account: 'workspace:*',
        angular_rspack_design: 'workspace:*',
      },
};
