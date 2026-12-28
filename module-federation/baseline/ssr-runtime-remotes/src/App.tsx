import Hero from './features/catalog/Hero';
import Campaign from './features/catalog/Campaign';
import Catalog from './features/catalog/Catalog';
import ProductCard from './features/product/ProductCard';
import ProductDetail from './features/product/ProductDetail';
import Recommendations from './features/product/Recommendations';
import Account from './features/account/Account';
import Checkout from './features/checkout/Checkout';
import v1 from './features/design/v1';
import v2 from './features/design/v2';
import { useState } from 'react';
import {
  Dialog,
  StoreToolbar,
  StoreFooter,
  useChannels,
  type DesignMode,
  StoreLogo,
  useCart,
} from 'zephyr-examples-storefront/react';
import type { Product, Region } from './shared/contracts';
import { products, campaign } from 'zephyr-examples-storefront/server-catalog';
import { Remote, Tag } from './Remote';

const recommended = [products[1], products[3], products[4], products[5]];

export function App() {
  const [inspect, setInspect] = useState(false);
  const [config, setConfig] = useState(false);
  const [mode, setMode] = useState<DesignMode>('v1');
  const [selected, setSelected] = useState<Product>();
  const [category, setCategory] = useState('');
  const cart = useCart(products, 'store-cart');
  const { channels, release } = useChannels();

  function kit(region?: Region) {
    const version =
      mode === 'split' ? (region && channels[region] !== 'Production' ? 'v2' : 'v1') : mode;
    return version === 'v1' ? v1 : v2;
  }
  const host = kit();
  const catalog = kit('catalog'),
    product = kit('product'),
    checkout = kit('checkout'),
    account = kit('account');
  function compose() {
    setInspect(true);
    setMode('split');
  }
  function add(item: Product, option: string) {
    cart.add(item, option);
    setSelected(undefined);
    document.getElementById('cart')?.scrollIntoView({ block: 'nearest' });
  }
  return (
    <div
      className="page"
      id="top"
      data-inspect={inspect ? '' : undefined}
      data-ds={host.version}
      style={host.tokens}
    >
      <header className="remote flush" data-region="host">
        <Tag name="host" version={host.version} />
        <StoreToolbar
          logo={<StoreLogo src="/zephyr.svg" />}
          count={cart.count}
          inspect={inspect}
          onInspect={setInspect}
          mode={mode}
          onMode={setMode}
          onConfig={() => setConfig(true)}
          disabled={false}
        />
      </header>

      <Remote name="catalog" className="hero flush" ui={catalog}>
        <Hero product={products[0]} compose={compose} ui={catalog} />
      </Remote>
      <div className="body">
        <main className="main">
          <Remote name="catalog" id="products" ui={catalog}>
            <Catalog
              products={products}
              ProductCard={ProductCard}
              add={add}
              open={setSelected}
              category={category}
              setCategory={setCategory}
              ui={catalog}
            />
          </Remote>
          <Remote name="product" className="recs" ui={product}>
            <Recommendations products={recommended} open={setSelected} ui={product} />
          </Remote>
        </main>
        <aside className="rail">
          <Remote name="checkout" id="cart" className="panel" ui={checkout}>
            <Checkout {...cart} ui={checkout} />
          </Remote>
          <Remote name="account" id="account" className="panel" ui={account}>
            <Account
              channels={channels}
              ui={account}
              release={(name, channel) => {
                release(name, channel);
                setMode('split');
              }}
            />
          </Remote>
        </aside>
      </div>
      <Remote name="catalog" id="campaign" className="campaign" ui={catalog}>
        <Campaign group={campaign} portrait={products[2].looks[0]} />
      </Remote>
      <StoreFooter
        tag={<Tag name="host" version={host.version} />}
        logo={<StoreLogo src="/zephyr.svg" />}
        source="https://github.com/ZephyrCloudIO/zephyr-showcase/tree/main/module-federation/ssr-runtime-remotes"
        compose={compose}
        setCategory={setCategory}
      />

      {config && (
        <Dialog title="Federation config" close={() => setConfig(false)}>
          <p>Stable product · Single application build</p>
          <p>
            The design system in Split uses v1.4 for Production and v2.0 for Canary and Preview.
            Manage these demo channels under Account.
          </p>
        </Dialog>
      )}
      {selected && (
        <Dialog title={selected.name} close={() => setSelected(undefined)}>
          <Remote name="product" ui={product}>
            <ProductDetail product={selected} ui={product} add={add} />
          </Remote>
        </Dialog>
      )}
    </div>
  );
}
