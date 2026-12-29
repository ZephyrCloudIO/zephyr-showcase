# How close does reverse tree shaking get to a native monolith?

Teams can release storefront features independently with Module Federation. What does a shopper pay for that independence? We compare three production builds of the same store, from the first visit through a demo order.

## What does each production build ship?

Each cell shows initial load / cumulative through checkout in Brotli KiB. The gap compares the linked release with the native build in that row. The mixed React host uses Vite. Its Rspack and Webpack controls use the same source.

| Storefront | Monolith | Classic federation | Reverse tree shaking | Gap in KiB and % |
|---|---:|---:|---:|---:|
| [Angular Rspack](angular-rspack/) | 65.9 / 65.9 | 381.3 / 381.3 | 63.6 / 63.6 | -2.2 KiB (-3.4%) / -2.2 KiB (-3.4%) |
| [Angular Vite](angular-vite/) | 64.4 / 64.4 | 406.5 / 406.5 | 63.8 / 63.8 | -0.6 KiB (-0.9%) / -0.6 KiB (-0.9%) |
| [React Rsbuild](react-rsbuild/) | 80.4 / 80.9 | 291.2 / 291.9 | 76.8 / 76.8 | -3.7 KiB (-4.6%) / -4.1 KiB (-5.1%) |
| [React mixed](react-vite-rspack-webpack/) (Vite) | 76.5 / 76.9 | 294.3 / 296.2 | 74.4 / 74.8 | -2.1 KiB (-2.7%) / -2.1 KiB (-2.7%) |
| [React mixed](react-vite-rspack-webpack/) (Rspack) | 76.3 / 76.8 | 294.3 / 296.2 | 74.4 / 74.8 | -1.9 KiB (-2.5%) / -2.0 KiB (-2.6%) |
| [React mixed](react-vite-rspack-webpack/) (Webpack) | 82.3 / 82.9 | 294.3 / 296.2 | 74.4 / 74.8 | -8.0 KiB (-9.7%) / -8.0 KiB (-9.7%) |
| [React Webpack](react-webpack/) | 77.4 / 77.9 | 249.4 / 250.2 | 76.7 / 76.8 | -0.6 KiB (-0.8%) / -1.1 KiB (-1.4%) |
| [React SSR](ssr-runtime-remotes/) | 77.1 / 77.1 | 273.8 / 273.8 | 77.2 / 77.2 | +0.1 KiB (+0.1%) / +0.1 KiB (+0.1%) |
| [TanStack Router](tanstack-router-rsbuild/) | 109.0 / 109.5 | 325.8 / 326.5 | 104.2 / 104.2 | -4.8 KiB (-4.4%) / -5.2 KiB (-4.8%) |

At checkout, the linked clients used 68.1% to 84.3% less Brotli JavaScript than classic federation. **All seven primary native builds became ready sooner than their linked counterparts.** Median readiness took 129–700 ms longer for the linked builds. They beat classic federation in five of seven stores. This run includes network and edge costs. It cannot isolate the cause of the delay.

All 23 pinned previews passed the browser checks. All 18 live comparisons stayed below 0.5% overhead. React SSR had the largest increase at 55 bytes (0.070%). The [full report](benchmark/results/bfeed1907e1a199dc081f25b30f1e6b190a5cab6/0ca8dbc17/) includes 158 timed visits, request counts, timings, ranges, deployment versions and reproduction steps. Cloudflare Workers rendered the stable SSR product in all three modes. These timings exclude Fastify.

## Do shoppers see the same storefront?

**Reverse tree shaking matched classic federation pixel for pixel** on all seven storefronts, both on first load and at checkout. The monoliths matched too, except for one link on the server-rendered React page.

Read each comparison from left to right. The columns show the **monolith**, **reverse tree shaking** and **classic Module Federation** (unshaken).

### React Rsbuild

![Three identical React Rsbuild storefronts with the Edge Hoodie banner, product grid and cart](benchmark/results/9fc18961d9e5c7974c575d155f4aadf0b06eea28/screenshots/react-rsbuild-initial.png)

![All three React Rsbuild checkout dialogs show the same items and a $230.40 total](benchmark/results/9fc18961d9e5c7974c575d155f4aadf0b06eea28/screenshots/react-rsbuild-checkout.png)

### React SSR

The monolith says “Open local build”. Both federated builds say “Open pinned build”. All 636 pixels that differed were in this link.

![Close-up of the React SSR release panel showing the local and pinned build links](benchmark/results/9fc18961d9e5c7974c575d155f4aadf0b06eea28/screenshots/react-ssr-vite-detail.png)

<details>
<summary>Full-size screenshots for all seven storefronts and nine monolith builds</summary>

| Storefront | First load | Checkout |
|---|---|---|
| Angular Rspack | [Storefront](benchmark/results/9fc18961d9e5c7974c575d155f4aadf0b06eea28/screenshots/angular-rspack-initial.png) | [Order review](benchmark/results/9fc18961d9e5c7974c575d155f4aadf0b06eea28/screenshots/angular-rspack-checkout.png) |
| Angular Vite | [Storefront](benchmark/results/9fc18961d9e5c7974c575d155f4aadf0b06eea28/screenshots/angular-vite-initial.png) | [Order review](benchmark/results/9fc18961d9e5c7974c575d155f4aadf0b06eea28/screenshots/angular-vite-checkout.png) |
| React Rsbuild | [Storefront](benchmark/results/9fc18961d9e5c7974c575d155f4aadf0b06eea28/screenshots/react-rsbuild-initial.png) | [Order review](benchmark/results/9fc18961d9e5c7974c575d155f4aadf0b06eea28/screenshots/react-rsbuild-checkout.png) |
| React mixed (Vite) | [Storefront](benchmark/results/9fc18961d9e5c7974c575d155f4aadf0b06eea28/screenshots/react-mixed-vite-initial.png) | [Order review](benchmark/results/9fc18961d9e5c7974c575d155f4aadf0b06eea28/screenshots/react-mixed-vite-checkout.png) |
| React mixed (Rspack) | [Storefront](benchmark/results/9fc18961d9e5c7974c575d155f4aadf0b06eea28/screenshots/react-mixed-rspack-initial.png) | [Order review](benchmark/results/9fc18961d9e5c7974c575d155f4aadf0b06eea28/screenshots/react-mixed-rspack-checkout.png) |
| React mixed (Webpack) | [Storefront](benchmark/results/9fc18961d9e5c7974c575d155f4aadf0b06eea28/screenshots/react-mixed-webpack-initial.png) | [Order review](benchmark/results/9fc18961d9e5c7974c575d155f4aadf0b06eea28/screenshots/react-mixed-webpack-checkout.png) |
| React Webpack | [Storefront](benchmark/results/9fc18961d9e5c7974c575d155f4aadf0b06eea28/screenshots/react-webpack-initial.png) | [Order review](benchmark/results/9fc18961d9e5c7974c575d155f4aadf0b06eea28/screenshots/react-webpack-checkout.png) |
| React SSR | [Storefront](benchmark/results/9fc18961d9e5c7974c575d155f4aadf0b06eea28/screenshots/react-ssr-vite-initial.png) | [Order review](benchmark/results/9fc18961d9e5c7974c575d155f4aadf0b06eea28/screenshots/react-ssr-vite-checkout.png) |
| TanStack Router | [Storefront](benchmark/results/9fc18961d9e5c7974c575d155f4aadf0b06eea28/screenshots/tanstack-router-rsbuild-initial.png) | [Order review](benchmark/results/9fc18961d9e5c7974c575d155f4aadf0b06eea28/screenshots/tanstack-router-rsbuild-checkout.png) |

</details>

Chromium 161 captured 23 deployments of [showcase commit `9fc1896`](https://github.com/ZephyrCloudIO/zephyr-showcase/commit/9fc18961d9e5c7974c575d155f4aadf0b06eea28). Each visit used a fresh browser context with a 1,440 × 960 viewport. These screenshots keep the SSR controls visible and show checkout before order confirmation. The [automated comparison](benchmark/journeys/storefront.mjs) hides the SSR release controls and captures the cart after confirmation.

## How much JavaScript does federation add with the same optimizer?

**Six of seven linked clients stayed below 0.5% overhead at both checkpoints.** React SSR added 1,132 bytes (1.453%). It needs to save 743 bytes to meet the target.

The [standalone apps](baseline/) now use the host's loading states, fallback UI, retries and inspectors where applicable. Bundler aliases resolve feature imports locally. The paired comparison uses the same compiler, dependency installation and minifier for both clients. Each cell shows initial load / cumulative through checkout in Brotli bytes or percent.

| Storefront | Native | Linked | Extra bytes | Overhead |
|---|---:|---:|---:|---:|
| [Angular Rspack](baseline/angular-rspack/) | 65,054 / 65,054 | 65,165 / 65,165 | +111 / +111 | +0.171% / +0.171% |
| [Angular Vite](baseline/angular-vite/) | 65,264 / 65,264 | 65,324 / 65,324 | +60 / +60 | +0.092% / +0.092% |
| [React Rsbuild](baseline/react-rsbuild/) | 78,521 / 78,565 | 78,608 / 78,652 | +87 / +87 | +0.111% / +0.111% |
| [React mixed](baseline/react-vite-rspack-webpack/) | 76,067 / 76,532 | 76,164 / 76,629 | +97 / +97 | +0.128% / +0.127% |
| [React Webpack](baseline/react-webpack/) | 78,473 / 78,513 | 78,575 / 78,615 | +102 / +102 | +0.130% / +0.130% |
| [React SSR](baseline/ssr-runtime-remotes/) | 77,906 / 77,906 | 79,038 / 79,038 | +1,132 / +1,132 | +1.453% / +1.453% |
| [TanStack Router](baseline/tanstack-router-rsbuild/) | 106,516 / 106,556 | 106,697 / 106,737 | +181 / +181 | +0.170% / +0.170% |

The [before and after comparison](benchmark/results/bfeed1907e1a199dc081f25b30f1e6b190a5cab6/0ca8dbc17/#what-changed-when-we-matched-the-native-hosts) shows why the gap narrowed. The native controls gained up to 2,959 bytes. The linked builds changed by at most nine bytes through checkout. Replaying the original linked files reproduced the same six passes. The [paired check](benchmark/release/#compare-both-clients-with-the-same-optimizer) measures size on loopback. It cannot establish a speed advantage.

## Historical live results with the specialized adapter

This run used showcase tools at `92b06b7` and With TAP at `bb2878477`. The adapter rewrote client code, chose feature groups and changed when the inspector loaded. The following numbers apply only to that experiment.

Each cell shows initial load / cumulative through checkout in Brotli KiB. The last column compares the composed page with the monolith at both checkpoints.

| Storefront | Monolith | Classic federation | Release-linked JS | Gap in KiB and % |
|---|---:|---:|---:|---:|
| [Angular · Rspack](angular-rspack/) | 65.9 / 65.9 | 381.4 / 381.4 | 61.3 / 61.3 | -4.5 KiB (-6.9%) / -4.5 KiB (-6.9%) |
| [Angular · Vite](angular-vite/) | 64.3 / 64.3 | 406.5 / 406.5 | 61.4 / 61.4 | -3.0 KiB (-4.6%) / -3.0 KiB (-4.6%) |
| [React · Rsbuild](react-rsbuild/) | 80.0 / 80.5 | 291.1 / 291.9 | 75.1 / 75.5 | -4.9 KiB (-6.1%) / -4.9 KiB (-6.1%) |
| [React · mixed bundlers](react-vite-rspack-webpack/) · Vite host | 75.7 / 76.2 | 294.3 / 296.3 | 72.4 / 72.9 | -3.3 KiB (-4.3%) / -3.3 KiB (-4.3%) |
| ↳ [Rspack baseline](baseline/react-vite-rspack-webpack/) | 75.8 / 76.3 | 294.3 / 296.3 | 72.4 / 72.9 | -3.4 KiB (-4.4%) / -3.4 KiB (-4.5%) |
| ↳ [Webpack baseline](baseline/react-vite-rspack-webpack/) | 81.9 / 82.5 | 294.3 / 296.3 | 72.4 / 72.9 | -9.5 KiB (-11.6%) / -9.6 KiB (-11.6%) |
| [React · Webpack](react-webpack/) | 76.9 / 77.4 | 249.5 / 250.2 | 75.1 / 75.5 | -1.8 KiB (-2.4%) / -1.9 KiB (-2.5%) |
| [React SSR · Vite](ssr-runtime-remotes/) | 72.7 / 72.7 | 274.0 / 274.0 | 72.9 / 72.9 | +0.2 KiB (+0.2%) / +0.2 KiB (+0.2%) |
| [TanStack Router · Rsbuild](tanstack-router-rsbuild/) | 108.6 / 109.1 | 325.6 / 326.4 | 103.7 / 104.1 | -5.0 KiB (-4.6%) / -5.0 KiB (-4.6%) |

**In that run, all seven storefronts stayed below 0.5% JavaScript overhead at both checkpoints.** Six delivered 2.5–6.9% less JavaScript through checkout than their primary monoliths. React SSR delivered 185 bytes more (+0.248%). The two extra mixed builds also passed. We use Vite as the primary reference because it builds the host.

The [release linker](benchmark/release/) uses private ES module packs from the same federated source revision. It resolves the selected imports before final tree shaking and minification. The [previous request-time composer](benchmark/results/ad0f310ad5a4f1770d09acac6088dceb93ee3fea/6377520c7/) used uploaded factories. Across one checkout per store, the linked releases reduced JavaScript requests from 64 to 25. Compiler choices, chunk layout and deferred inspector code also affect the result.

**Smaller JavaScript did not always mean faster startup.** Four linked storefronts took longer to become ready than their primary native builds. All seven had a lower median than classic federation. Network conditions varied substantially. The [timings and interrupted attempts](benchmark/results/ad0f310ad5a4f1770d09acac6088dceb93ee3fea/bb2878477/) include the ranges and failed runs.

The [158 accepted cold visits](benchmark/results/ad0f310ad5a4f1770d09acac6088dceb93ee3fea/bb2878477/results.json) covered [23 pinned HTTPS previews](benchmark/results/ad0f310ad5a4f1770d09acac6088dceb93ee3fea/bb2878477/previews.json) at storefront commit `ad0f310` and linker commit `bb2878477`. The [parity check](benchmark/results/ad0f310ad5a4f1770d09acac6088dceb93ee3fea/bb2878477/parity.json) also covered the inspector and direct routes. This run cannot approve a different commit.

Cloudflare Workers served the linked pages. Zephyr served the verified client files. For SSR, Workers rendered the stable product on each request with bundled server components. The timings exclude Fastify and server-side remote loading.

## What changes between builds?

- **Monolith.** One application imports its features locally. The production bundler can optimize across them. The app keeps intentional lazy imports.
- **Classic federation.** A host loads independently built catalog, product, checkout, account and design modules at runtime.
- **Reverse tree shaking.** A release job links the selected host and remote packs. Changing a remote requires a new link. Compatible host packs can be reused.

The [seven standalone baselines](baseline/) use the corresponding host framework, production settings and shared dependency versions. The mixed example also builds the same source with Rspack and Webpack. Vite is its primary comparison because Vite builds the host. The server-rendered example uses the stable product for both server HTML and hydration.

## How to read the numbers

The gap is **composed bytes minus monolith bytes**. Divide the gap by monolith bytes and multiply by 100 for the percentage. A positive gap means the composed page costs more. We report regressions too.

Each run starts with an empty browser cache. The first checkpoint requires the catalog, recommendations, account, cart, campaign and design controls. The second includes all earlier requests plus filtering, product selection, cart edits and order confirmation. The inspector and direct route checks run separately.

We compress each decoded JavaScript response separately at Brotli quality 4 and gzip level 6. The report also records raw bytes, CSS, request counts and actual transfers. Chromium measures script execution and largest contentful paint. Storefront readiness and checkout duration include browser automation overhead. These lab timings cannot establish what every shopper experiences.

## Reproduce a comparison

For the current results, use showcase `bfeed19` and With TAP `0ca8dbc17`. For the historical results, use the runner from showcase commit `92b06b7` with the measured source checkout at `ad0f310`. New builds need a new preview index. Use Node 26 and the repository's pnpm version. Run these commands at the repository root with a [preview index](benchmark/) for the checked-out commit.

```sh
pnpm --filter @zephyr-examples/scripts install --frozen-lockfile
pnpm -C scripts exec playwright install chromium
pnpm -C scripts sync-baselines --check
node module-federation/benchmark/run.mjs --pins previews.json --public
```

The public run compares monoliths with classic federation. Omit `--public` for all three modes. Creating composed deployments requires access to the pinned With TAP adapter. An incomplete public run cannot satisfy the merge check.

The [benchmark guide](benchmark/) describes preview preparation, Chromium parity checks, the full merge gate and result review. Review the generated table and raw samples before changing the numbers above.
