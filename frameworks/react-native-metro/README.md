---
name: React Native + Metro
slug: frameworks/react-native-metro
description: React Native app with Metro bundler and Module Federation, deployed with Zephyr Cloud
framework: react
bundler: metro
features: [module-federation]
complexity: advanced
---

# React Native + Metro

> React Native app with Metro bundler and Module Federation, deployed with Zephyr Cloud.

The example is a notes app. The host loads two remotes at runtime and stores the notes.

| App                 | Role                                                          | Dev server port |
| ------------------- | ------------------------------------------------------------- | --------------- |
| `apps/example-host` | Host. It provides React, React Native and the native modules. | 8081            |
| `apps/text-editor`  | Remote `MFTextEditor`. It exposes the editor.                 | 8082            |
| `apps/notes-list`   | Remote `MFNotesList`. It exposes the list of notes.           | 8083            |

The remotes have no native project. They use the shared modules of the host, so they cannot run without it.

## Tech stack

- React Native 0.88 with Metro 0.87, the New Architecture and Hermes
- Module Federation 2 with `@module-federation/metro`
- [Rock](https://www.rockjs.dev), the new name of RNEF, for the dev servers and native builds
- `zephyr-metro-plugin`, which deploys each app to Zephyr Cloud

## Quick start

You need Node.js 22.13 or later, pnpm, Xcode, and Ruby for iOS. You need JDK 17 and the Android SDK for Android.

```bash
npx degit ZephyrCloudIO/zephyr-showcase/frameworks/react-native-metro my-app
cd my-app
pnpm install
pnpm pods
pnpm dev
```

`pnpm dev` starts the three dev servers. In a second terminal, start the host app:

```bash
pnpm ios
```

For Android, first forward the dev server ports to the device:

```bash
pnpm adbreverse
pnpm android
```

In development, the host loads the remotes from the local dev servers. The dev servers do not use Zephyr.

## Deploy

```bash
pnpm build            # iOS and Android
pnpm bundle:ios       # iOS only
pnpm bundle:android   # Android only
```

Each command builds the production bundles and deploys them to Zephyr Cloud. The remotes deploy before the host, because the host resolves its remotes during the build.

The commands need a Zephyr Cloud sign-in. Without it, they stop with an error and deploy nothing.

A native release build also bundles the host, so it deploys the host. Deploy the remotes for the same platform first:

```bash
pnpm --filter MFTextEditor --filter MFNotesList bundle:ios
pnpm ios:release
```

## Checks

```bash
pnpm typecheck
pnpm lint
pnpm test
```

## Metro version exception

React Native 0.88 uses Metro 0.87. Two packages do not accept that version yet. `pnpm-workspace.yaml` contains an exception for each:

- **`peerDependencyRules`** allows Metro 0.87.4 for `@module-federation/metro` 2.9.7 only. The package code works with Metro 0.87, but its peer range is `^0.82.1`. Module Federation widened the range in [pull request 5335](https://github.com/module-federation/core/pull/5335). Remove the block when you update to a release that contains this change.
- **`overrides`** (the `@rock-js/plugin-metro` lines) gives `@rock-js/plugin-metro` Metro 0.87.4 instead of 0.85. Without it, the dev server and the bundle commands use different Metro versions. Remove those lines when Rock depends on Metro 0.87.

`apps/example-host/metro.config.js` also contains two settings for React Native 0.87 and later. The comments there explain them.

Keep the `metro` packages in each `package.json` on the same version as the exception.

This example stays on React Native 0.88 because React Native 0.89 needs Metro 0.88. With `@module-federation/metro` 2.9.7 and Metro 0.88, a release remote requests its exposed module at the wrong URL and cannot load it. You can update when a stable `@module-federation/metro` release contains [pull request 5420](https://github.com/module-federation/core/pull/5420) and accepts Metro 0.88.

## Learn more

- [Zephyr Cloud documentation](https://docs.zephyr-cloud.io)
- [Module Federation for Metro](https://module-federation.io)
