---
name: Astro
slug: frameworks/astro
description: Astro static site with Zephyr Cloud deployment
framework: astro
bundler: vite
features: [ssg]
complexity: beginner
productionUrl: https://production-zephyr-example-astro-zephyr-showcase-zephy-b7ff49-ze.zephyrcloud.app
---

# Astro

An Astro site with a starter page and a Markdown blog.

## Quick start

Use Node.js 26 and pnpm 12.

```bash
npx degit ZephyrCloudIO/zephyr-showcase/frameworks/astro my-app
cd my-app
pnpm install
pnpm dev
```

The dev server runs at <http://localhost:4321>.

## What's inside

- `astro.config.mjs` adds `withZephyr()` to the Astro integrations.
- `src/pages/index.astro` is the starter page. Its components are in `src/components/home/`, and its content and styles are in `src/starter-page/`.
- `src/content/blog/` holds the Markdown and MDX posts. `src/content.config.ts` defines their schema.
- `src/pages/blog/` lists and renders the posts.
- `src/pages/rss.xml.js` creates the RSS feed.

Set `site` in `astro.config.mjs` to your own URL. The sitemap and the RSS feed use it.

## Deploy

```bash
pnpm build
```

The build uploads the app to Zephyr Cloud and prints the live URL. Sign in to Zephyr when prompted.

Run `pnpm preview` to serve the production build locally.

## Learn more

- [Astro documentation](https://docs.astro.build)
- [Zephyr Cloud documentation](https://docs.zephyr-cloud.io)

## Credit

The blog theme is based on [Bear Blog](https://github.com/HermanMartinus/bearblog/).
