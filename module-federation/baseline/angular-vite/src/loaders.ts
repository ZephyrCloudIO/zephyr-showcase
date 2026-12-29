export const loaders: Record<string, () => Promise<unknown>> = {
  'angular_vite_account/Account': () => import('angular_vite_account/Account'),
  'angular_vite_catalog/Hero': () => import('angular_vite_catalog/Hero'),
  'angular_vite_catalog/Catalog': () => import('angular_vite_catalog/Catalog'),
  'angular_vite_catalog/Campaign': () => import('angular_vite_catalog/Campaign'),
  'angular_vite_checkout/Checkout': () => import('angular_vite_checkout/Checkout'),
  'angular_vite_product/ProductDetail': () => import('angular_vite_product/ProductDetail'),
  'angular_vite_product/Recommendations': () => import('angular_vite_product/Recommendations'),
  'angular_vite_design/v1': () => import('angular_vite_design/v1'),
  'angular_vite_design/v2': () => import('angular_vite_design/v2'),
};
