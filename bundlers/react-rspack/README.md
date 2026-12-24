---
name: React + Rspack
slug: bundlers/react-rspack
description: React application with Rspack bundler, deployed with Zephyr Cloud
framework: react
bundler: rspack
features: []
complexity: beginner
productionUrl: https://production-rspack-react-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app
---

# React + Rspack

A React and TypeScript app built with Rspack.

## Quick start

Use Node.js 26 and pnpm 12.

```bash
npx degit ZephyrCloudIO/zephyr-showcase/bundlers/react-rspack my-app
cd my-app
pnpm install
pnpm dev
```

The dev server runs at <http://localhost:8080>. It also deploys each build to Zephyr Cloud.

## What's inside

- `rspack.config.ts` wraps the Rspack config with `withZephyr()`.
- `src/App.tsx` is the entry component. Start your app here.
- `src/starter-page` is the page that you see first. Delete this folder when you do not need it.

## Deploy

```bash
pnpm build
```

The build uploads the app to Zephyr Cloud and prints the live URL. Sign in to Zephyr when prompted.

Run `pnpm preview` to serve the production build locally.

## Learn more

- [Rspack documentation](https://rspack.rs)
- [Zephyr Cloud documentation](https://docs.zephyr-cloud.io)
