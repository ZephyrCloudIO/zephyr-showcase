---
name: Angular + Rspack Module Federation
slug: module-federation/angular-rspack
description: Angular micro-frontends using Rspack Module Federation, deployed with Zephyr Cloud
framework: angular
bundler: rspack
features: [module-federation, typescript]
complexity: intermediate
productionUrl: https://production-angular-rspack-store-host-zephyr-showcase--90930b-ze.zephyrcloud.app
---

# NEVER LOCALHOST · Angular and Rspack

Each app declares its port and federation settings in `rspack.config.ts`.
[The shared configuration](storefront.config.ts) applies `withZephyr()` and compiles entry points before the first visit.
The [`@nx/angular-rspack`](https://nx.dev/docs/technologies/angular/angular-rspack/introduction) adapter compiles Angular 22 with Rspack 2. It requires `@angular/ssr` even for this browser build.

The host passes its store and design components to each remote.
The apps share Angular and the storefront library as singletons to prevent duplicate component IDs.

## Run the store

Use Node.js 26 and pnpm 12. Sign in to Zephyr when prompted.
The [storefront package](https://www.npmjs.com/package/zephyr-examples-storefront) supplies the views, catalog, styles and photos.
[The host](host/src/app.component.ts) passes its Rspack remote imports to the shared Angular storefront through `STOREFRONT`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [the host](http://localhost:7360) after all apps start.
Zephyr stays active in development. A development build can replace the deployment at your branch URL.

| Development app | Responsibilities or exposed modules |
| --- | --- |
| [`angular_rspack_store_host`](http://localhost:7360) | Navigation, layout, footer, cart state and release settings |
| [`angular_rspack_catalog`](http://localhost:7361) | `Hero`, `Catalog` and `Campaign` |
| [`angular_rspack_product`](http://localhost:7362) | `ProductDetail` and `Recommendations` |
| [`angular_rspack_checkout`](http://localhost:7363) | `Checkout` with cart quantities, discounts and demo orders |
| [`angular_rspack_account`](http://localhost:7364) | `Account` with profile and release controls |
| [`angular_rspack_design`](http://localhost:7365) | `v1` and `v2` with buttons, product cards and CSS tokens |

Select **Boundaries** to see which app owns each region. **Inspect Config** shows the remote entries.
The design remote exposes two themes in one deployment. The host includes the v1.4 fallback.
Use **DS** to compare v1.4 and v2.0. In **Split**, change a region under **Account → Manage channels**.
These settings affect only the current tab. They do not change Zephyr tags or deployments.

## Test and deploy

Playwright starts the development servers when needed.

```sh
pnpm exec playwright install chromium
pnpm test
```

Set `HOST_URL` to the deployed host URL to test a deployment.
Stop the development servers before you deploy. Run `pnpm build` in a Git repository with a remote.
The build deploys the remotes before the host. Use the URLs in the build log.
To deploy a single remote, run `pnpm --filter angular_rspack_product build`.
