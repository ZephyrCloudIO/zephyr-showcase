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
    Hero: () => import('angular_rspack_catalog/Hero'),
    Catalog: () => import('angular_rspack_catalog/Catalog'),
    Campaign: () => import('angular_rspack_catalog/Campaign'),
    Recommendations: () => import('angular_rspack_product/Recommendations'),
    ProductDetail: () => import('angular_rspack_product/ProductDetail'),
    Checkout: () => import('angular_rspack_checkout/Checkout'),
    Account: () => import('angular_rspack_account/Account'),
    v1: () => import('angular_rspack_design/v1'),
    v2: () => import('angular_rspack_design/v2'),
  },
};

@Component({
  selector: 'app-root',
  imports: [Storefront],
  providers: [{ provide: STOREFRONT, useValue: options }],
  template: '<store-front />',
})
export class AppComponent {}
