# Zephyr Showcase

Starter projects and reference examples for [Zephyr Cloud](https://zephyr-cloud.io).

Explore the [multi-bundler storefront](module-federation/react-vite-rspack-webpack), [shared components](packages/storefront), and [TAP design](zephyr-examples.tap-design).

> **Quick start:** `npx degit ZephyrCloudIO/zephyr-showcase/{slug} my-app` to scaffold any example.

The **Production** column opens the live deployment of `main` on Zephyr Cloud. React Native examples have no web page. The two Live Releases examples open a pinned release that a server loads, not a web app.

## Bundlers

Zephyr Cloud integrated with different bundlers — no Module Federation.

| Example | Production | Framework | Bundler | Complexity |
|---------|------------|-----------|---------|------------|
| [Parcel + React](bundlers/parcel-react) | [Open](https://production-parcel-react-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app) | react | parcel | beginner |
| [React + Rspack](bundlers/react-rspack) | [Open](https://production-rspack-react-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app) | react | rspack | beginner |
| [React + Vite](bundlers/react-vite) | [Open](https://production-vite-react-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app) | react | vite | beginner |
| [React + Rolldown](bundlers/rolldown-react) | [Open](https://production-rolldown-react-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app) | react | rolldown | beginner |
| [React + Rollup](bundlers/rollup-react) | [Open](https://production-rollup-react-ts-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app) | react | rollup | beginner |
| [React + tsdown](bundlers/tsdown) | [Open](https://production-tsdown-react-components-zephyr-showcase-ze-811f60-ze.zephyrcloud.app) | react | tsdown | beginner |

## Module Federation

Micro-frontend architecture with Module Federation, Zephyr's core value proposition.

| Example | Production | Framework | Bundler | Complexity |
|---------|------------|-----------|---------|------------|
| [Angular + Rspack Module Federation](module-federation/angular-rspack) | [Open](https://production-angular-rspack-store-host-zephyr-showcase--90930b-ze.zephyrcloud.app) | angular | rspack | intermediate |
| [Angular + Vite Module Federation](module-federation/angular-vite) | [Open](https://production-angular-vite-store-host-zephyr-showcase-ze-ab68d7-ze.zephyrcloud.app) | angular | vite | intermediate |
| [React + Rsbuild Module Federation](module-federation/react-rsbuild) | [Open](https://production-nl-rsbuild-host-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app) | react | rsbuild | intermediate |
| [React Multi-Bundler Module Federation](module-federation/react-vite-rspack-webpack) | [Open](https://production-vite-host-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app) | react | webpack | advanced |
| [React + Webpack Module Federation](module-federation/react-webpack) | [Open](https://production-webpack-store-host-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app) | react | webpack | intermediate |
| [Server-Rendered Federated Remotes with Canary Releases](module-federation/ssr-runtime-remotes) | [Open](https://production-ssr-store-host-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app) | react | rsbuild | advanced |
| [TanStack Router + Rsbuild Module Federation](module-federation/tanstack-router-rsbuild) | [Open](https://production-tanstack-store-rsbuild-host-zephyr-showcas-660a1c-ze.zephyrcloud.app) | tanstack | rsbuild | intermediate |

## Frameworks

Non-React frameworks, meta-frameworks, and React Native.

| Example | Production | Framework | Bundler | Complexity |
|---------|------------|-----------|---------|------------|
| [Angular + Vite](frameworks/angular-vite) | [Open](https://production-vite-angular-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app) | angular | vite | beginner |
| [Astro](frameworks/astro) | [Open](https://production-zephyr-example-astro-zephyr-showcase-zephy-b7ff49-ze.zephyrcloud.app) | astro | vite | beginner |
| [Ember + Vite](frameworks/ember-vite) | [Open](https://production-vite-ember-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app) | ember | vite | beginner |
| [Modern.js](frameworks/modernjs) | [Open](https://production-modernjs-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app) | react | rspack | intermediate |
| [React Native + Metro](frameworks/react-native-metro) | — | react | metro | advanced |
| [React Native + Re.Pack](frameworks/react-native-repack) | — | react | repack | advanced |
| [Rspress](frameworks/rspress) | [Open](https://production-rspress-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app) | react | rspack | beginner |
| [SolidJS + Vite](frameworks/solid-vite) | [Open](https://production-vite-solid-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app) | solid | vite | beginner |
| [Svelte + Vite](frameworks/svelte-vite) | [Open](https://production-vite-svelte-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app) | svelte | vite | beginner |
| [TanStack Start](frameworks/tanstack-start) | [Open](https://production-tanstack-start-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app) | tanstack | vite | intermediate |

## Server

Server-side and edge runtime examples.

| Example | Production | Framework | Bundler | Complexity |
|---------|------------|-----------|---------|------------|
| [Live Hono Releases on Node.js and Cloudflare Workers](server/hono-live-releases) | [Open](https://production-hono-live-releases-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app) | hono | rolldown | advanced |
| [Nitro + Elysia](server/nitro-elysia) | [Open](https://production-nitro-elysia-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app) | nitro | nitro | beginner |
| [Nitro Hello World](server/nitro-hello-world) | [Open](https://production-nitro-hello-world-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app) | nitro | nitro | beginner |
| [Nitro + Hono](server/nitro-hono) | [Open](https://production-nitro-hono-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app) | nitro | nitro | beginner |
| [Live Releases in Node.js with clearCache](server/node-clear-cache) | [Open](https://production-node-clear-cache-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app) | node | rolldown | advanced |
| [SSR with a Zephyr HTML Shell](server/ssr-html-shell) | [Open](https://production-ssr-html-shell-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app) | react | vite | beginner |
| [SSR Release Pinning](server/ssr-release-pinning) | [Open](https://production-ssr-release-pinning-zephyr-showcase-zephyr-b4bef6-ze.zephyrcloud.app) | react | vite | intermediate |
| [Streaming SSR from Zephyr Snapshot Assets](server/ssr-snapshot-assets) | [Open](https://production-ssr-snapshot-assets-zephyr-showcase-zephyr-532176-ze.zephyrcloud.app) | react | vite | advanced |

## Build Systems

Monorepo build system integrations.

| Example | Production | Framework | Bundler | Complexity |
|---------|------------|-----------|---------|------------|
| [Nx + Rspack Module Federation](build-systems/nx-rspack-mf) | [Open](https://production-nx-store-host-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app) | react | rspack | advanced |
| [Turborepo + Rspack Module Federation](build-systems/turborepo-rspack-mf) | [Open](https://production-turbo-store-host-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app) | react | rspack | advanced |
| [Vite+ and Module Federation](build-systems/vite-plus) | [Open](https://production-vite-plus-host-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app) | react | vite | advanced |

## Learn More

- [Zephyr Cloud Docs](https://docs.zephyr-cloud.io)
- [Zephyr Cloud Dashboard](https://app.zephyr-cloud.io)
