---
name: TanStack Start
slug: frameworks/tanstack-start
description: TanStack Start application with Vite, deployed with Zephyr Cloud
framework: tanstack
bundler: vite
features: [ssr]
complexity: intermediate
productionUrl: https://production-tanstack-start-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app
---

# TanStack Start

A server-rendered React app built with TanStack Start, Vite and Tailwind CSS.

## Quick start

Use Node.js 26 and pnpm 12.

```bash
npx degit ZephyrCloudIO/zephyr-showcase/frameworks/tanstack-start my-app
cd my-app
pnpm install
pnpm dev
```

The dev server runs at <http://localhost:3000>.

## What's inside

- `vite.config.ts` adds `withZephyrTanstackStart()` after the TanStack Start and React plugins.
- `src/routes/` holds the file-based routes. `src/routes/__root.tsx` is the root layout.
- `src/starter-page/` holds the components and styles of the home page.
- `src/routes/demo/` shows server functions, API routes and three rendering modes. You can delete it with its links in `src/components/Header.tsx`.
- `src/routeTree.gen.ts` is generated. Do not edit it.

Run `pnpm test` to run the unit tests.

## Deploy

```bash
pnpm build
```

The build uploads the app to Zephyr Cloud and prints the live URL. Sign in to Zephyr when prompted.

## Learn more

- [TanStack Start documentation](https://tanstack.com/start)
- [TanStack Router documentation](https://tanstack.com/router)
- [Zephyr Cloud documentation](https://docs.zephyr-cloud.io)
