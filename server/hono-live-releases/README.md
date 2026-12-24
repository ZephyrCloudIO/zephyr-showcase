---
name: Live Hono Releases on Node.js and Cloudflare Workers
slug: server/hono-live-releases
description: One Hono release runs on a Node.js host and a Cloudflare Workers host. Both change releases without a restart or a new deployment
framework: hono
bundler: rolldown
features: [edge, typescript]
complexity: advanced
productionUrl: https://production-hono-live-releases-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app
---

# Live Hono Releases on Node.js and Cloudflare Workers

> One Hono release runs on a Node.js host and a Cloudflare Workers host. Both change releases without a restart or a new deployment

> [!WARNING]
> The Node.js host uses `module.clearCache()`, which is only in Node.js nightly builds and is in early development ([nodejs/node#61767](https://github.com/nodejs/node/pull/61767)). The API can change.
> We tested the Workers host in the local Workers runtime only, not on Cloudflare.

## Tech Stack

- Hono 5 for the release and for both hosts
- Rolldown builds the release. `zephyr-rolldown-plugin` deploys it.
- The Node.js host uses `@hono/node-server` and `module.clearCache()`
- The Workers host uses [Dynamic Workers](https://developers.cloudflare.com/dynamic-workers/)

## Quick Start

```bash
npx degit ZephyrCloudIO/zephyr-showcase/server/hono-live-releases my-app
cd my-app
pnpm install
pnpm dev           # Node.js host on http://localhost:8080
pnpm dev:worker    # Workers host on http://localhost:8787
```

`pnpm dev:worker` runs locally and does not need a Cloudflare account.
By default, both hosts download and run the release that we deployed for this example. [Deploy](#deploy) shows how to run your own.

On Node.js 24 or later without `clearCache()`, `pnpm dev` prints a warning. Releases still change, but every old release stays in memory.
To use a nightly for one command, run:

```bash
pnpm dlx node@runtime:28.0.0-nightly202612231083142e48 --run dev
```

## What's Inside

| File | Purpose |
| --- | --- |
| [`src/index.ts`](src/index.ts) | The Hono app that you release. Zephyr hosts it. |
| [`rolldown.config.ts`](rolldown.config.ts) | Builds the release and adds `release.json`, a list of the files and their hashes |
| [`hosts/source.ts`](hosts/source.ts) | Downloads and checks a release. Both hosts use it. |
| [`hosts/node.ts`](hosts/node.ts), [`hosts/node-releases.ts`](hosts/node-releases.ts) | The Node.js host |
| [`hosts/worker.ts`](hosts/worker.ts), [`wrangler.jsonc`](wrangler.jsonc) | The Workers host |

A Zephyr environment selects the live release. When it changes, each host does these steps:

1. It downloads every file and checks the hashes.
2. It loads the release and sends it one `GET /` request.
3. It sends new requests to the new release.

If a step fails, the current release stays live. Open `/_host` on each host to see its release and its last error.

### The two hosts

| | Node.js | Cloudflare Workers |
| --- | --- | --- |
| Loads code with | `import()` from a temporary folder | The `LOADER` binding, in a separate isolate |
| Frees old code with | `clearCache()` for each file, after the last response ends | Nothing to do. The runtime stops unused isolates. |
| Checks for a release | Every 2 seconds | When a request arrives, at most every 2 seconds |
| Release can use | Everything that the host process can use | Only the bindings in `env`. Network access is off. |

### Rules for a release

- **Use web APIs only.** Hono and web APIs work in both runtimes. `node:` modules do not work with this Workers configuration.
- **Do not keep state in memory.** The Workers runtime can stop an isolate at any time.
- **Do not start timers when the module loads.** Workers does not allow this. In Node.js, a timer keeps the old release in memory.
- **Get configuration from `c.env`.** Each host gives its values to the release there.

### Trust

The hosts run the code that they download. They accept only HTTPS hosts in `ALLOWED_RELEASE_HOSTS` and do not follow redirects.
The default, `zephyrcloud.app`, accepts every Zephyr deployment. Set the exact host of your environment for more protection.
The hashes find incomplete downloads. They do not prove who built the release.

### Settings

Set these in `.env` for Node.js, or in `vars` in `wrangler.jsonc` for Workers.

| Variable | Default | Purpose |
| --- | --- | --- |
| `RELEASE_URL` | The `production` environment of this example | The environment URL to load |
| `ALLOWED_RELEASE_HOSTS` | `zephyrcloud.app` | Trusted hosts and their subdomains, separated by commas |
| `CHECK_MS` | `2000` | Minimum time between checks |
| `PORT` | `8080` | HTTP port of the Node.js host |

## Tests

```bash
pnpm test
```

The tests deploy nothing and do not need an account.

| Level | Command | What it checks |
| --- | --- | --- |
| Release | `pnpm test:release` | The same Vitest tests of the Hono app, in Node.js and in the Workers runtime |
| Hosts | `pnpm test:hosts` | Release changes, rollbacks and broken releases on both hosts, against a local server |

The host tests use `node --test`, because Vitest replaces the module loader that the Node.js host depends on.
The Workers host runs in the Wrangler test harness. One test makes sure that a release cannot use the network.
The memory test needs a nightly with `clearCache()`. Other versions skip it.

## Deploy

```bash
pnpm build    # Builds the release and deploys it to Zephyr Cloud
```

1. In Zephyr, create an environment for the application. Point it to the version that you deployed.
2. Set `RELEASE_URL` to the environment URL and start a host.
3. Change `src/index.ts` and run `pnpm build` again. The live release does not change yet.
4. In Zephyr, deploy the new version to the environment. Both hosts change to it.
5. Roll back the environment. The earlier release returns.

The change is not immediate. In our tests on 2026-12-23, the environment URL changed 11 and 28 seconds after the request to Zephyr.

To deploy the Workers host, run `pnpm deploy:cloudflare`. Dynamic Workers need the [Workers Paid plan](https://developers.cloudflare.com/dynamic-workers/pricing/).

## Learn More

- [Hono](https://hono.dev)
- [Dynamic Workers](https://developers.cloudflare.com/dynamic-workers/)
- [Test Cloudflare Workers](https://developers.cloudflare.com/workers/testing/)
- [`module.clearCache()` in the Node.js source](https://github.com/nodejs/node/blob/main/doc/api/module.md#moduleclearcachespecifier-options)
- [Zephyr Cloud Docs](https://docs.zephyr-cloud.io)
