import { Component } from '@angular/core';
import { STOREFRONT, Storefront, type StoreOptions } from 'zephyr-examples-storefront/angular';
import logo from 'zephyr-examples-storefront/assets/zephyr.svg';

const options: StoreOptions = {
  bundler: 'Rspack',
  prefix: 'angular_rspack_',
  logo,
  source:
    'https://github.com/ZephyrCloudIO/zephyr-showcase/tree/main/module-federation/angular-rspack',
  load: {
    Hero: () => import('./features/catalog/Hero'),
    Catalog: () => import('./features/catalog/Catalog'),
    Campaign: () => import('./features/catalog/Campaign'),
    Recommendations: () => import('./features/product/Recommendations'),
    ProductDetail: () => import('./features/product/ProductDetail'),
    Checkout: () => import('./features/checkout/Checkout'),
    Account: () => import('./features/account/Account'),
    v1: () => import('./features/design/v1'),
    v2: () => import('./features/design/v2'),
  },
};

@Component({
  selector: 'app-root',
  imports: [Storefront],
  providers: [{ provide: STOREFRONT, useValue: options }],
  template: '<store-front />',
})
export class AppComponent {}
