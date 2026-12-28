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

The sync command owns `src/features/` and copied files under `src/shared/`. It replaces stale copies and removes obsolete files in those directories. Each Angular host supplies its own local inspector entry. Update dependency ranges and lockfiles together. The check compares resolved versions too.

Each host owns its entry point, state, routing, and bundler configuration. Chromium checks the rendered result. The [comparison](../README.md) lists these apps separately from the starter catalog.
