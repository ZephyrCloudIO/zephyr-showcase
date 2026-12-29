# Native storefronts

Copy one directory to run the store without Module Federation. Each directory includes its own dependencies, lockfile, assets and production configuration.

| App | Production build | Federated source |
|---|---|---|
| [Angular with Rspack](angular-rspack/) | Rspack | [Host and remotes](../angular-rspack/) |
| [Angular with Vite](angular-vite/) | Vite | [Host and remotes](../angular-vite/) |
| [React with Rsbuild](react-rsbuild/) | Rsbuild | [Host and remotes](../react-rsbuild/) |
| [React with three bundlers](react-vite-rspack-webpack/) | Vite, Rspack, Webpack | [Host and remotes](../react-vite-rspack-webpack/) |
| [React with Webpack](react-webpack/) | Webpack | [Host and remotes](../react-webpack/) |
| [Server rendering](ssr-runtime-remotes/) | Vite and Fastify | [Host and remotes](../ssr-runtime-remotes/) |
| [TanStack Router](tanstack-router-rsbuild/) | Rsbuild | [Host and remotes](../tanstack-router-rsbuild/) |

## Run one app

From the selected folder, run `pnpm install --frozen-lockfile`, then `pnpm dev`. Use `pnpm typecheck` to check the source. An authenticated `pnpm build` deploys to Zephyr. Use a preview project for benchmark builds.

The mixed app writes to `dist/vite`, `dist/rspack` and `dist/webpack`. Run `pnpm build`, `pnpm build:rspack` and `pnpm build:webpack` in that order.

The SSR build produces client assets and a Fastify bundle. Set `CLIENT_ORIGIN` to the immutable client origin without a trailing slash. Run `pnpm start`. The server listens on loopback port 7250 unless you set `HOST` or `PORT`. The static client alone does not qualify for SSR measurements.

## Change a feature

Edit the corresponding federated example first. From the repository root, run `pnpm -C scripts sync-baselines`. Review the copied files and run `pnpm -C scripts sync-baselines --check`.

The sync command copies features, assets, shared code and host components. It also generates the import map in each app’s `paths.json`. TypeScript, the production bundler and the [paired size check](../benchmark/release/#compare-both-clients-with-the-same-optimizer) use that map. The bundler reads absolute paths from `aliases.cjs`.

For example, the [Rsbuild host](react-rsbuild/src/App.tsx) still calls `lazy(() => import('rsbuild_checkout/Checkout'))`. Its [alias](react-rsbuild/paths.json) resolves to `src/features/checkout/Checkout.tsx`. The bundler can split the feature at that import. The native app needs no remote entry or federation runtime.

Keep the host’s loading states, timeouts, error boundaries, retries and inspector where the example provides them. Local adapters describe the bundled features and load them from the app. The SSR server renders the stable product. The browser loads the corresponding local modules before hydration.

Update dependency ranges and lockfiles together. The sync check compares resolved versions. The benchmark tests check that every alias points inside the standalone app. Chromium checks the rendered result. The [comparison](../README.md) lists these apps separately from the starter catalog.
