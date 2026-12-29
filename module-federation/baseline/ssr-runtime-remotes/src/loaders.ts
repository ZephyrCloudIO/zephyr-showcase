export const loaders: Record<string, () => Promise<unknown>> = {
  'ssr_account/Account': () => import('ssr_account/Account'),
  'ssr_catalog/Hero': () => import('ssr_catalog/Hero'),
  'ssr_catalog/Catalog': () => import('ssr_catalog/Catalog'),
  'ssr_catalog/Campaign': () => import('ssr_catalog/Campaign'),
  'ssr_checkout/Checkout': () => import('ssr_checkout/Checkout'),
  'ssr_product/ProductDetail': () => import('ssr_product/ProductDetail'),
  'ssr_product/Recommendations': () => import('ssr_product/Recommendations'),
  'ssr_product/ProductCard': () => import('ssr_product/ProductCard'),
  'ssr_design/v1': () => import('ssr_design/v1'),
  'ssr_design/v2': () => import('ssr_design/v2'),
};
