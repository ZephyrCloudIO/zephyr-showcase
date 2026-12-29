# How close does reverse tree shaking get to a native monolith?

Teams can release storefront features independently with Module Federation. What does a shopper pay for that independence? We compare three production builds of the same store, from the first visit through a demo order.

## How much JavaScript does federation add with the same optimizer?

**Two of seven linked clients stayed below 0.5% overhead at both checkpoints.** Both Angular builds passed. Four React clients still need to save 233–330 bytes through checkout. React SSR needs to save 3,713 bytes.

We compiled each [standalone monolith](baseline/) and its federated counterpart with the same dependency installation, compiler, chunking rules and minifier. Each cell shows initial load / cumulative through checkout in Brotli bytes or percent.

| Storefront | Native | Linked | Extra bytes | Overhead |
|---|---:|---:|---:|---:|
| Angular Rspack | 65,054 / 65,054 | 65,168 / 65,168 | +114 / +114 | +0.18% / +0.18% |
| Angular Vite | 65,051 / 65,051 | 65,315 / 65,315 | +264 / +264 | +0.41% / +0.41% |
| React Rsbuild | 77,902 / 77,942 | 78,617 / 78,661 | +715 / +719 | +0.92% / +0.92% |
| React mixed | 75,542 / 76,007 | 76,164 / 76,629 | +622 / +622 | +0.82% / +0.82% |
| React Webpack | 77,941 / 77,981 | 78,574 / 78,614 | +633 / +633 | +0.81% / +0.81% |
| React SSR | 74,947 / 74,947 | 79,034 / 79,034 | +4,087 / +4,087 | +5.45% / +5.45% |
| TanStack Router | 105,935 / 105,975 | 106,697 / 106,737 | +762 / +762 | +0.72% / +0.72% |

Both clients passed local Chromium checks for markup, screenshots and shopping actions. The mixed example has one source tree, so this experiment uses one native control. The [method and raw results](benchmark/release/#compare-both-clients-with-the-same-optimizer) cover local size only. The full live matrix has not run with this adapter.

The original native production builds answer a second question. How does a linked app compare with what a team ships using its own bundler? Those builds already optimize JavaScript. Their compiler, chunking and preload choices can change the sign of the gap. For example, React Rsbuild shipped 82,402 bytes through checkout with its usual bundler and 77,942 with the shared optimizer. The current linked client shipped 78,661 bytes.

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

For the historical results, use the runner from showcase commit `92b06b7` with the measured source checkout at `ad0f310`. New builds need a new preview index. Use Node 26 and the repository's pnpm version. Run these commands at the repository root with a [preview index](benchmark/) for the checked-out commit.

```sh
pnpm --filter @zephyr-examples/scripts install --frozen-lockfile
pnpm -C scripts exec playwright install chromium
pnpm -C scripts sync-baselines --check
node module-federation/benchmark/run.mjs --pins previews.json --public
```

The public run compares monoliths with classic federation. Omit `--public` for all three modes. Creating composed deployments requires access to the pinned With TAP adapter. An incomplete public run cannot satisfy the merge check.

The [benchmark guide](benchmark/) describes preview preparation, Chromium parity checks, the full merge gate and result review. Review the generated table and raw samples before changing the numbers above.
