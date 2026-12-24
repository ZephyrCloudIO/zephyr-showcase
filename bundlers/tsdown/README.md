---
name: React + tsdown
slug: bundlers/tsdown
description: React component library starter with tsdown bundler, deployed with Zephyr Cloud
framework: react
bundler: tsdown
features: []
complexity: beginner
productionUrl: https://production-tsdown-react-components-zephyr-showcase-ze-811f60-ze.zephyrcloud.app
---

# React + tsdown

A React component library built with tsdown, and a demo page that deploys to Zephyr Cloud.

## Quick start

Use Node.js 26 and pnpm 12.

```bash
npx degit ZephyrCloudIO/zephyr-showcase/bundlers/tsdown my-app
cd my-app
pnpm install
pnpm playground
```

## What's inside

- `src/index.ts` exports the library components. tsdown builds them with type declarations.
- `src/App.tsx` is the demo page. `src/main.tsx` renders it.
- `src/starter-page` holds the components of the demo page. The library does not include them.
- `playground/` is a Vite app for local development.
- `tsdown.config.ts` builds both entries and adds `withZephyr()` to the demo page.

## Commands

| Command | Result |
| --- | --- |
| `pnpm playground` | Starts the playground |
| `pnpm test` | Runs the unit tests |
| `pnpm typecheck` | Checks the types |
| `pnpm build` | Builds the library and deploys the demo page |
| `pnpm dev` | Builds and deploys again after each change |

## Deploy

```bash
pnpm build
```

The build uploads the app to Zephyr Cloud and prints the live URL. Sign in to Zephyr when prompted.

## Learn more

- [tsdown documentation](https://tsdown.dev)
- [Zephyr Cloud documentation](https://docs.zephyr-cloud.io)
