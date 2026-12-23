---
name: React Native + Re.Pack
slug: frameworks/react-native-repack
description: React Native super app with Re.Pack and Module Federation, deployed with Zephyr Cloud
framework: react
bundler: repack
features: [module-federation]
complexity: advanced
---

# React Native super app

| iOS                                                        | Android                                                            |
| ---------------------------------------------------------- | ------------------------------------------------------------------ |
| <img src="./docs/ios_demo.gif" alt="iOS Demo" width="300"> | <img src="./docs/android_demo.gif" alt="Android Demo" width="300"> |

## Architecture Overview

Below you can find diagrams that illustrate the architecture of the React Native super app.

### High-level architecture

<img src="./docs/architecture_overview.png" alt="High-level architecture" height="400">

### Standalone app architecture

<img src="./docs/standalone_architecture_overview.png" alt="Standalone app architecture" height="400">

### Versioning architecture overview

<img src="./docs/versioning_overview.png" alt="Versioning architecture overview" style="width: 100%; height: auto;">

## Tech stack

- React Native 0.89 with the New Architecture and Hermes
- [Re.Pack](https://re-pack.dev) 5 with Rspack
- Module Federation 2
- [Rock](https://www.rockjs.dev) for native builds
- `zephyr-repack-plugin`, which deploys each app to Zephyr Cloud

## Quick start

You need Node.js 22.13 or later, pnpm, Xcode, and Ruby for iOS. You need JDK 17 and the Android SDK for Android.

```bash
npx degit ZephyrCloudIO/zephyr-showcase/frameworks/react-native-repack my-app
cd my-app
pnpm install
pnpm --filter MobileHost pods
pnpm dev
```

`pnpm dev` starts a dev server for the host and for each mini app. In a second terminal, start the host app:

```bash
pnpm run:mobile-host:ios
```

For Android, first forward the dev server ports to the device:

```bash
pnpm adbreverse
pnpm run:mobile-host:android
```

In development, the host loads the mini apps from these local dev servers. Set `ZC=1` to load them from Zephyr Cloud instead. With `ZC=1`, the dev servers also deploy each build.

| App       | Dev server port |
| --------- | --------------- |
| Host      | 8081            |
| Cart      | 9000            |
| Inventory | 9001            |
| Checkout  | 9002            |
| Orders    | 9003            |

### Run a mini app without the host

Install the pods of the mini app first. Stop the host dev server, because both use port 8081.

```bash
pnpm --filter MobileCart pods
pnpm start:standalone:mobile-cart
pnpm run:mobile-cart:ios
```

## Deploy

```bash
pnpm build            # iOS and Android
pnpm bundle:ios       # iOS only
pnpm bundle:android   # Android only
```

Each command builds the production bundles and deploys them to Zephyr Cloud. The mini apps deploy before the host, because the host resolves its remotes during the build.

A native release build also runs the host bundle command, so it deploys the host. Deploy the mini apps for the same platform first.

```bash
pnpm --filter MobileHost ios --configuration Release
```

## Checks

```bash
pnpm typecheck
pnpm lint
pnpm test
```

## Change a shared dependency

`packages/mobile-sdk/lib` holds the versions that all apps share. Change the version there, then update each `package.json`:

```bash
pnpm align-deps
pnpm install
```
