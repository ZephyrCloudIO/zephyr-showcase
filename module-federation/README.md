# How close does reverse tree shaking get to a native monolith?

Teams can release storefront features independently with Module Federation. What does a shopper pay for that independence? We compare three production builds of the same store, from the first visit through a demo order.

## JavaScript downloaded by a shopper

Each cell shows initial load / cumulative through checkout in Brotli KiB. The last column compares the composed page with the monolith at both checkpoints.

| Storefront | Monolith | Classic federation | Reverse tree shaking | Gap in KiB and % |
|---|---:|---:|---:|---:|
| [Angular · Rspack](angular-rspack/) | — | — | — | — |
| [Angular · Vite](angular-vite/) | — | — | — | — |
| [React · Rsbuild](react-rsbuild/) | — | — | — | — |
| [React · mixed bundlers](react-vite-rspack-webpack/) · Vite host | — | — | — | — |
| ↳ [Rspack baseline](baseline/react-vite-rspack-webpack/) | — | — | — | — |
| ↳ [Webpack baseline](baseline/react-vite-rspack-webpack/) | — | — | — | — |
| [React · Webpack](react-webpack/) | — | — | — | — |
| [Fastify SSR · Vite](ssr-runtime-remotes/) | — | — | — | — |
| [TanStack Router · Rsbuild](tanstack-router-rsbuild/) | — | — | — | — |

**No verified deployment results yet.** A dash means that the full preview matrix has no approved run. The previous React comparison measured two delivery modes. It did not include native monoliths. Angular and server rendering also need verification with the composer.

## What changes between builds?

- **Monolith.** One application imports its features locally. The production bundler can optimize across them. The app keeps intentional lazy imports.
- **Classic federation.** A host loads independently built catalog, product, checkout, account and design modules at runtime.
- **Reverse tree shaking.** The edge composer uses the same host and remote snapshots. It selects the modules the page needs and serves the composed result.

The [seven standalone baselines](baseline/) use the corresponding host framework, production settings and shared dependency versions. The mixed example also builds the same source with Rspack and Webpack. Vite is its primary comparison because Vite builds the host. The server-rendered example uses the stable product for both server HTML and hydration.

## How to read the numbers

The gap is **composed bytes minus monolith bytes**. Divide the gap by monolith bytes and multiply by 100 for the percentage. A positive gap means the composed page costs more. We report regressions too.

Each run starts with an empty browser cache. The first checkpoint requires the catalog, recommendations, account, cart, campaign and design controls. The second includes all earlier requests plus filtering, product selection, cart edits and order confirmation. The inspector and direct route checks run separately.

We compress each decoded JavaScript response separately at Brotli quality 4 and gzip level 6. The report also records raw bytes, CSS, request counts and actual transfers. Chromium measures script execution and largest contentful paint. Storefront readiness and checkout duration include browser automation overhead. These lab timings cannot establish what every shopper experiences.

## Reproduce a comparison

Use Node 26 and the repository's pnpm version. Run these commands at the repository root with a [preview index](benchmark/) for the checked-out commit.

```sh
pnpm --filter @zephyr-examples/scripts install --frozen-lockfile
pnpm -C scripts exec playwright install chromium
pnpm -C scripts sync-baselines --check
node module-federation/benchmark/run.mjs --pins previews.json --public
```

The public run compares monoliths with classic federation. Omit `--public` for all three modes. Creating composed deployments requires access to the pinned With TAP adapter. An incomplete public run cannot satisfy the merge check.

The [benchmark guide](benchmark/) describes preview preparation, Chromium parity checks, the full merge gate and result review. Review the generated table and raw samples before changing the numbers above.
