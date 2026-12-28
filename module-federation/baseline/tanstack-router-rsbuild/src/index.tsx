import { mount } from './shared/mount';
import { lazyRouteComponent } from '@tanstack/react-router';
import { createStoreRouter } from './shared/router';
import App, { Catalog, Checkout, Home } from './App';

const router = createStoreRouter({
  Layout: App,
  Home,
  Catalog,
  ProductDetail: lazyRouteComponent(() => import('./features/product/ProductDetail')),
  Checkout,
});

mount(router);
