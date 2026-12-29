# Link ES module packs at release time

Each application can produce a private pack independently. The release job selects one host and its remotes. It resolves the imports before the final tree shaking, chunk splitting and minification pass. The browser receives static ES modules. The preview Worker serves the selected HTML and renders the stable SSR page.

This experiment measures what a release build can deliver. It requires new pack inputs. It cannot recover the original ES module graph from previously uploaded factory bundles.

## How the release job gets its inputs

The preview publisher captures the expose paths from the actual federation configuration through the packer's `onReleaseInputs` callback. It stores one private JSON record per build in `test-results/benchmark/inputs/`. Retain these records and the original build directories. Never publish the private records with the web assets.

The adapter reads the emitted edge graphs. It matches each build ID, commit, application UID and pack digest. The packer resolves aliases through the container directory. Expose paths come from the private records. The name of an exposed module can differ from its source filename.

The [link job](link.mjs) accepts a versioned selection without an example name. For literal imports, it follows the selected graph. For runtime calls, it generates lazy imports from each application's allowed remotes and exposes. A registration cannot change a pinned entry. This subset cannot load arbitrary runtime plugins or discover unselected remotes.

## Inputs and limits

- [The storefront adapter](storefront.mjs) reads each example at the reviewed Git revision. It checks deployment identities and writes one pack per host or remote. It uses the federated app sources. The native apps remain independent controls.
- Each private pack records schema version 1, the compiler, application ID, snapshot, lockfile digest, modules, dependencies and exposes or entry. The trusted selection records each pack's SHA-256 digest. Keep the selection and packs private.
- [The release job](link.mjs) reads those packs and uses a frozen installation of the dependencies. The linker checks the lockfile and module references. The publisher must check package versions, peer dependencies and share scopes. This experiment uses one compatible installation per example.
- The linker preserves the application's imports and combines styles into the entry stylesheet. Use the existing composer for incompatible package resolutions, open-ended runtime targets or deferred styles.
- The showcase producer expects workspace packages with tracked client files in `src/`, common sources in `shared/` and outputs in `dist/` or `dist/browser/`. It uses client entry conventions, Angular compilation and CommonJS inspector metadata. Use [clientInputs](../matrix.mjs) to specify a different entry or global styles. Use workspace-relative paths after compilation. The server fixture supplies the stable product and deployment constants. The release job does not rewrite feature source or group components by name.
- Other layouts can call `federationBindings` with their own source resolver, then use `buildModulePack` and `linkRelease`. Supply a versioned transform for framework-specific compilation. Keep benchmark routing, SSR rendering and parity assertions in the fixture. The seven-store merge gate still requires the complete matrix.
- The linked and native builds use different bundler pipelines. A smaller result can reflect chunk boundaries, compiler choices and deferred work. The inspector and direct visits have separate measurements. The shopping result does not describe every route.

## Build the previews

Use the [preview setup](../README.md) to prepare the reviewed checkout and deploy its controls. Keep Zephyr enabled. Retain the frozen installations, SSR client builds, stable remote records and server deployment file. Assemble the native and classic records into `controls.json`. The builder ignores pre-existing composed entries. The build IDs must match the private records. Use `--inputs` if those records are in a separate directory.

Set `WITH_TAP_DIR` to a clean With TAP checkout at the [pinned revision](../adapters/with-tap.mjs). Install the packer with the frozen workspace lockfile. Set `SOURCE` to the reviewed showcase checkout. Set `OUT` to a new private directory outside the repository. Run these commands from the checkout with the benchmark tools.

```sh
B=module-federation/benchmark
node "$B/release/build.mjs" --root "$SOURCE" --pins controls.json --output "$OUT"
```

The builder verifies the deployed control records. It creates private inputs under `packs/<name>/` and public files under `dist/<name>/`. It also creates the SSR renderer. Publish only each individual `dist/<name>/` directory to a separate immutable Zephyr preview. Never upload the parent directory.

Record each Zephyr response in `sites.json`, keyed by example name. Include `immutableUrl`, `snapshotId`, `buildId` and `productionChanged`. The preview job requires `productionChanged` to be false.

```sh
node "$B/release/preview.mjs" --pins controls.json --sites sites.json --output "$OUT"
```

The job verifies the files at each immutable origin. For HTML it removes only the expected Zephyr import map before comparison. It writes a Worker entry for each example. Use a preview service with version URLs enabled. Upload each entry with Wrangler. Keep the service's production traffic unchanged.

```sh
pnpm exec wrangler versions upload "$OUT/$NAME.js" --config "$PREVIEW_CONFIG"
```

Save each returned version preview URL as `url` and its full version UUID as `workerVersion` in `versions.json`, keyed by example name. Use the same compatibility date as the approved preview service. The measured service used `2026-12-12`.

```sh
node "$B/release/preview.mjs" --pins controls.json --sites sites.json --output "$OUT" --versions versions.json
RUNNER="$PWD/$B"
(cd "$SOURCE" && node "$RUNNER/run.mjs" --pins "$OUT/previews.json" --output "$OUT")
node "$RUNNER/release/review.mjs" "$OUT"
```

The runner checks the reviewed source commit, all selected snapshots, manifest digest, Worker version URL and response headers. Chromium verifies the bytes of each linked JavaScript and CSS response. A connection failure can trigger two more metadata requests. A browser failure or content mismatch invalidates the run. The review command recomputes the medians from all timed visits and reports every gap at or above 0.5%.

## Relink without application source

Keep the selected private files and a trusted copy of `selection.json` in the release system. Supply a directory with the matching package manifest, lockfile and installed dependencies as `DEPS`. Preserve the dependency layout. An external symlink to the entire dependency directory can change relative paths in CommonJS wrappers. Export `NAME`, `DEPS`, `OUT` and `WITH_TAP_DIR` for the example.

```sh
node --input-type=module <<'JS'
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { linkStore } from './module-federation/benchmark/release/link.mjs';
const { WITH_TAP_DIR: tap, DEPS: cwd, OUT, NAME } = process.env;
const packs = join(OUT, 'packs', NAME);
const selection = JSON.parse(readFileSync(join(packs, 'selection.json')));
const release = await linkStore({ tap, cwd, packs, selection });
console.log(release.manifestHash);
JS
```

A new remote requires a new trusted selection and release. Keep the existing host pack when its imports and metadata remain compatible. Publish all files together. Retain the prior immutable release for rollback. This path is opt-in. It does not change request-time composition.

## Compare both clients with the same optimizer

Use this check to evaluate the 0.5% size target. Keep the original production builds to measure the effect of switching from each team's current toolchain.

Run the [comparison](compare.mjs) after the release build above. Keep the reviewed sources, private packs, installed dependencies and renderer in place. Install Chromium as described in the [benchmark guide](../README.md).

```sh
node "$B/release/compare.mjs" --root "$SOURCE" --pins controls.json --output "$OUT"
```

The command writes screenshots and `comparison.json` under the release output directory. Keep those files outside the public deployment. The [recorded local run](../results/bfeed1907e1a199dc081f25b30f1e6b190a5cab6/0ca8dbc17/comparison.json) includes both clients, both checkpoints, the inspector and all emitted JavaScript. It records request counts, raw bytes, gzip, Brotli, CSS and parity hashes.

- The [native control](native.mjs) reads tracked standalone sources. It builds one pack with local imports and no remotes or federation runtime. It keeps the original static and lazy imports.
- The linked client uses the selected host and remote packs. The command verifies the selected snapshots and reproduces the release manifest before measurement.
- Both use [the same link function](link.mjs), frozen dependency installation, ES2022 target, production defines, esbuild splitting and Rolldown minification. Both Angular clients use ahead-of-time compilation. The check rejects different installed versions of shared libraries and Angular tools.
- Each client starts in a fresh Chromium context on loopback. The check compares normalized markup and full-page screenshots at readiness and after checkout. It checks the inspector, design changes and direct router visits separately. SSR uses the corresponding server markup and the stable product.
- Each native bundler and the release linker read the same standalone import map. The linker resolves exact aliases in the host pack. It keeps the original lazy imports. The mixed application has one source tree, so this check compiles one native client.

The [paired results](../../README.md) use Brotli quality 4 per response. The `remaining` field gives the minimum bytes to remove for strictly less than 0.5% overhead. The calculation uses integer bytes before rounding.

### Isolate changes to the native control

To compare new controls with a saved release, copy the original `packs/`, `dist/` and `render.js` into a private output directory. Use a checkout that contains both source revisions and the frozen dependencies. Supply the original preview index.

```sh
node "$B/release/compare.mjs" --replay --root "$SOURCE" --pins "$OLD_INDEX" --output "$COPY"
```

The check rejects changes to the seven federated source directories. It verifies the original snapshots and reproduces each linked manifest. The saved renderer supplies the federated HTML. The check renders the new native SSR app separately. The [replay](../results/bfeed1907e1a199dc081f25b30f1e6b190a5cab6/0ca8dbc17/replay.json) records both revisions. A replay cannot supply deployment proof for the live gate.

### Earlier linker changes

Both the [previous run](../results/ad0f310ad5a4f1770d09acac6088dceb93ee3fea/b3dcb9415/comparison.json) and the [next run](../results/ad0f310ad5a4f1770d09acac6088dceb93ee3fea/1ac708dbb/comparison.json) used source `ad0f310` and the 43 build records described below. With TAP changed from `b3dcb9415` to `1ac708dbb`. Native bytes and parity hashes stayed the same.

- The linker shares one loader across aliases. It removes the runtime loader table when the entire pack only reads instance options.
- Both builds pool small static data chunks. The adapter supplies common workspace modules only when their compiled contents and package resolution match.
- The renderer identifies the exports it needs together for hydration. The linker groups these exports per container. The SSR client went from twelve scripts to seven. In a separate Chromium check, we blocked each of the five container chunks in turn. Each failure triggered client fallback. The cart remained available when a different container failed.
- Through checkout, mixed React saved 698 bytes, SSR saved 561, Webpack saved 411 and Rsbuild saved 290. Angular Rspack saved 280 and Angular Vite saved 213. TanStack Router was unchanged.

### Limits of the comparison

The controls keep the host UI, loading states and error handling. Their inspectors describe local files. Federated inspectors can show deployment URLs. The SSR clients now both render the release panel. The [parity check](../journeys/storefront.mjs) excludes that panel and its link from markup and pixel hashes, and checks hydration separately. Both clients pay for the panel’s JavaScript.

The SSR client uses ten local feature imports. The linker groups the remote exports into five containers for hydration. The linked runtime also checks the selected deployment URLs. The total includes differences in metadata, runtime code and compression across chunks. This comparison cannot assign the entire gap to any one of them.

The check measures bytes. It cannot establish a timing advantage or satisfy the live preview gate.

## Local check against the original production builds

With TAP `b3dcb9415` rebuilt the seven clients from the pinned federated source at showcase commit `ad0f310`. This check used the 43 original build outputs. They predate the capture callback, so we recovered their source paths from the saved private packs. We verified their UIDs, snapshots and factory pack hashes. New previews must capture their own source records.

One local Chromium visit per store matched the recorded native markup and full-page screenshot hashes at readiness and after checkout. The check exercised the inspector, design changes, SSR hydration and four direct routes. It checked loaded scripts and styles against the new manifests. The values below compare local Brotli bytes with the saved native medians. The mixed reference uses Vite.

| Storefront | Initial bytes | Through checkout | Initial gap | Checkout gap |
|---|---:|---:|---:|---:|
| Angular Rspack | 65,448 | 65,448 | −2.98% | −2.98% |
| Angular Vite | 65,528 | 65,528 | −0.51% | −0.51% |
| React Rsbuild | 78,907 | 78,951 | −3.65% | −4.19% |
| React mixed | 76,860 | 77,327 | −0.89% | −0.88% |
| React Webpack | 78,985 | 79,025 | +0.30% | −0.32% |
| React SSR | 79,595 | 79,595 | +6.89% | +6.89% |
| TanStack Router | 106,697 | 106,737 | −4.08% | −4.49% |

The SSR client retains its original hydration, fallback and runtime lookup logic. It loads 12 scripts through checkout. The earlier specialized client loaded one. The comparison does not isolate the cost of each change. These local checks do not satisfy the live merge gate or establish a timing result.

To reproduce the historical live benchmark, use the showcase runner from `92b06b7` with the matching archived index and With TAP `bb2878477`. Its adapter rewrote host and package source. Do not attribute its measurements to this version.
