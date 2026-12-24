---
name: Live Releases in Node.js with clearCache
slug: server/node-clear-cache
description: A Node.js server loads new Zephyr releases and rollbacks without a restart, and frees old code with module.clearCache()
framework: node
bundler: rolldown
features: [typescript]
complexity: advanced
productionUrl: https://production-node-clear-cache-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app
---

# Live Releases in Node.js with clearCache

> A Node.js server loads new Zephyr releases and rollbacks without a restart, and frees old code with module.clearCache()

> [!WARNING]
> **Nightly only, early development.** `module.clearCache()` landed in Node.js on 2026-12-22 ([nodejs/node#61767](https://github.com/nodejs/node/pull/61767)).
> No tagged release had it on 2026-12-23. Its stability is 1.0, so the API can change or disappear. Do not use this example in production.

## Tech Stack

- Node.js HTTP server in TypeScript. It has no runtime dependencies and no build step.
- Rolldown builds the release. `zephyr-rolldown-plugin` deploys it.
- A Zephyr environment selects the live release.

## Quick Start

```bash
npx degit ZephyrCloudIO/zephyr-showcase/server/node-clear-cache my-app
cd my-app
pnpm install
pnpm dlx node@runtime:28.0.0-nightly202612231083142e48 --run dev
```

pnpm downloads that nightly and uses it only for this command. Your installed Node.js does not change.
Open `http://localhost:8080`. The page shows the live release and the state of the server, and reloads every 2 seconds.

By default, the server downloads and runs the release that we deployed for this example. [Deploy](#deploy) shows how to run your own.

### Node.js versions without clearCache

`pnpm dev` also works on Node.js 24 or later without the nightly. The server prints a warning at startup. New releases and rollbacks load in the same way, but every old release stays in memory until you restart the server.

## What's Inside

| File | Purpose |
| --- | --- |
| [`src/index.ts`](src/index.ts) | The code that you release. Zephyr hosts it. |
| [`rolldown.config.ts`](rolldown.config.ts) | Builds the release and adds `release.json`, a list of the files and their hashes |
| [`server/releases.ts`](server/releases.ts) | Downloads, loads and clears releases |
| [`server/server.ts`](server/server.ts) | Checks for a new release every 2 seconds and handles requests |

`pnpm dev` does not use `node --watch`. That option follows imported files, so it would restart the server for each release.

When the environment serves a new release, the server does these steps:

1. It downloads every file and checks the hashes. If a step fails, the current release stays live.
2. It writes the files to a new temporary folder and imports the entry file.
3. It sends new requests to the new release. Active requests finish on the old release.
4. After the last request on the old release, it calls `dispose()`, clears each file with `clearCache()`, and deletes the folder.

### What clearCache adds

A new import URL is sufficient to load new code. But Node.js keeps each imported module in its cache, so the memory use grows with each release. `clearCache()` deletes the old module from that cache.

Run `pnpm memory` on the nightly to compare. It loads 100 local releases of about 1 MB and deploys nothing:

```text
With    clearCache(): the heap grew by 4 MB after 100 releases
Without clearCache(): the heap grew by 105 MB after 100 releases
```

### Rules for a release

- **Clear every file.** `clearCache()` clears one module and not its imports. The server uses the file list in `release.json`.
- **Use a new URL for each load.** ECMA-262 does not define a second import of the same request after a clear. Each load uses a new folder, also for a rollback.
- **Do not keep references.** A static import, a timer or a saved function keeps the old release in memory. Export `dispose()` to stop timers and close connections.
- **Bundle all dependencies.** The release runs from a temporary folder without `node_modules`. It can import `node:` modules.

### Trust

The server runs the code that it downloads. It accepts only HTTPS hosts in `ALLOWED_RELEASE_HOSTS` and refuses redirects.
The default, `zephyrcloud.app`, accepts every Zephyr deployment. Set the exact host of your environment for more protection.
The hashes find incomplete downloads. They do not prove who built the release.

### Settings

| Variable | Default | Purpose |
| --- | --- | --- |
| `RELEASE_URL` | The `production` environment of this example | The environment URL to load |
| `ALLOWED_RELEASE_HOSTS` | `zephyrcloud.app` | Trusted hosts and their subdomains, separated by commas |
| `CLEAR_CACHE` | `true` | Set to `false` to keep old releases in memory |
| `POLL_MS` | `2000` | Time between checks |
| `PORT` | `8080` | HTTP port |

You can put these in a `.env` file.

## Deploy

```bash
pnpm build    # Builds and deploys to Zephyr Cloud
```

1. In Zephyr, create an environment for the application. Point it to the version that you deployed.
2. Start the server with the environment URL: `RELEASE_URL=https://<your environment> pnpm dev`
3. Change `src/index.ts` and run `pnpm build` again. The live release does not change yet.
4. In Zephyr, deploy the new version to the environment. The page changes without a restart.
5. Roll back the environment. The earlier release returns.

The change is not immediate. In our tests on 2026-12-23, the environment URL served the new release 6 to 38 seconds after the request to Zephyr.
The server found it at one of its next checks.

`pnpm test` checks release changes, rollbacks, active requests and broken releases against a local server. It deploys nothing.

## Learn More

- [`module.clearCache()` in the Node.js source](https://github.com/nodejs/node/blob/main/doc/api/module.md#moduleclearcachespecifier-options)
- [Zephyr environments](https://docs.zephyr-cloud.io/features/tags-environments)
- [Zephyr Cloud Docs](https://docs.zephyr-cloud.io)
