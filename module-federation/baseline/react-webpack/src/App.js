import { lazy } from 'react';
import { Storefront } from 'zephyr-examples-storefront/react';
import { products, campaign } from 'zephyr-examples-storefront/catalog';
import logo from 'zephyr-examples-storefront/assets/zephyr.svg';

const Hero = lazy(() => import('./features/catalog/Hero'));
const Catalog = lazy(() => import('./features/catalog/Catalog'));
const Campaign = lazy(() => import('./features/catalog/Campaign'));
const ProductDetail = lazy(() => import('./features/product/ProductDetail'));
const Recommendations = lazy(() => import('./features/product/Recommendations'));
const Checkout = lazy(() => import('./features/checkout/Checkout'));
const Account = lazy(() => import('./features/account/Account'));

const providers = {
  v1: () => import('./features/design/v1'),
  v2: () => import('./features/design/v2'),
};

export default function App() {
  return (
    <Storefront
      views={{ Hero, Catalog, Campaign, ProductDetail, Recommendations, Checkout, Account }}
      providers={providers}
      products={products}
      campaign={campaign}
      logo={logo}
      bundler="Webpack"
      source="https://github.com/ZephyrCloudIO/zephyr-showcase/tree/main/module-federation/react-webpack"
      inspector={<p>Local features · Single application build</p>}
      cartKey="zephyr-store:webpack:cart"
    />
  );
}
