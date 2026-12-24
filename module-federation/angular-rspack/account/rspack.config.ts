import { storefront } from '../storefront.config';

export default storefront(7364, {
  name: 'angular_rspack_account',
  exposes: {
    './Account': './src/Account.ts',
  },
});
