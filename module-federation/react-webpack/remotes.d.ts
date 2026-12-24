// Webpack loads these modules from the remotes at runtime.
declare module 'webpack_store_design/*' {
  export { emerald as default } from 'zephyr-examples-storefront/react';
}
declare module 'webpack_store_catalog/Catalog' {
  export { Catalog as default } from 'zephyr-examples-storefront/react';
}
declare module 'webpack_store_catalog/Hero' {
  export { Hero as default } from 'zephyr-examples-storefront/react';
}
declare module 'webpack_store_catalog/Campaign' {
  export { Campaign as default } from 'zephyr-examples-storefront/react';
}
declare module 'webpack_store_product/ProductDetail' {
  export { ProductDetail as default } from 'zephyr-examples-storefront/react';
}
declare module 'webpack_store_product/Recommendations' {
  export { Recommendations as default } from 'zephyr-examples-storefront/react';
}
declare module 'webpack_store_checkout/Checkout' {
  export { Checkout as default } from 'zephyr-examples-storefront/react';
}
declare module 'webpack_store_account/Account' {
  export { Account as default } from 'zephyr-examples-storefront/react';
}

// Webpack handles these imports as assets.
declare module '*.css';
declare module '*.svg' {
  const url: string;
  export default url;
}
