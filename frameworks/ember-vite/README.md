---
name: Ember + Vite
slug: frameworks/ember-vite
description: Ember application with Vite bundler, deployed with Zephyr Cloud
framework: ember
bundler: vite
features: []
complexity: beginner
productionUrl: https://production-vite-ember-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app
---

# Ember + Vite

An Ember app built with Vite and Embroider.

## Quick start

Use Node.js 26 and pnpm 12.

```bash
npx degit ZephyrCloudIO/zephyr-showcase/frameworks/ember-vite my-app
cd my-app
pnpm install
pnpm dev
```

The dev server prints its local URL.

## What's inside

- `vite.config.mjs` adds `withZephyr()` after the Ember plugins.
- `app/templates/application.gjs` renders the starter page.
- `app/router.js` defines the routes.
- `tests/` holds the QUnit setup.

## Commands

| Command         | Result                                                           |
| --------------- | ---------------------------------------------------------------- |
| `pnpm dev`      | Starts the dev server                                            |
| `pnpm build`    | Builds the app and deploys it                                    |
| `pnpm lint`     | Checks JavaScript, templates, CSS and formatting                 |
| `pnpm lint:fix` | Fixes the lint and formatting problems that have automatic fixes |
| `pnpm test`     | Runs the tests in Chrome. Its Vite build also deploys the app.   |

## Deploy

```bash
pnpm build
```

The build uploads the app to Zephyr Cloud and prints the live URL. Sign in to Zephyr when prompted.

## Learn more

- [Ember guides](https://guides.emberjs.com)
- [Embroider](https://github.com/embroider-build/embroider)
- [Zephyr Cloud documentation](https://docs.zephyr-cloud.io)
