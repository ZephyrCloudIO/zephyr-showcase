import Account from '../src/features/account/Account';
import Hero from '../src/features/catalog/Hero';
import Catalog from '../src/features/catalog/Catalog';
import Campaign from '../src/features/catalog/Campaign';
import Checkout from '../src/features/checkout/Checkout';
import ProductDetail from '../src/features/product/ProductDetail';
import Recommendations from '../src/features/product/Recommendations';
import ProductCard from '../src/features/product/ProductCard';
import v1 from '../src/features/design/v1';
import v2 from '../src/features/design/v2';

export const modules = {
  account: { Account },
  catalog: { Hero, Catalog, Campaign },
  checkout: { Checkout },
  product: { ProductDetail, Recommendations, ProductCard },
  design: { v1, v2 },
};
