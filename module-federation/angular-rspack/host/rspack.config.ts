import { storefront } from '../storefront.config';

const ports = {
  angular_rspack_catalog: 7361,
  angular_rspack_product: 7362,
  angular_rspack_checkout: 7363,
  angular_rspack_account: 7364,
  angular_rspack_design: 7365,
};
const dev = process.env['NODE_ENV'] === 'development';

export default storefront(7360, {
  name: 'angular_rspack_store_host',
  remotes: Object.fromEntries(
    Object.entries(ports).map(([name, port]) => [
      name,
      name +
        '@' +
        (dev ? `http://localhost:${port}/mf-manifest.json` : `/${name}/mf-manifest.json`),
    ]),
  ),
});
