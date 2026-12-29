# Link ES module packs at release time

Each application can produce a private pack independently. The release job selects one host and its remotes. It resolves the imports before the final tree shaking, chunk splitting and minification pass. The browser receives static ES modules. The preview Worker serves the selected HTML and renders the stable SSR page.

This experiment measures what a release build can deliver. It requires new pack inputs. It cannot recover the original ES module graph from previously uploaded factory bundles.

## Inputs and limits

- [The storefront adapter](storefront.mjs) reads each example at the reviewed Git revision. It checks deployment identities and writes one pack per host or remote. It uses the federated app sources. The native apps remain independent controls.
- Each private pack records schema version 1, the compiler, application ID, snapshot, lockfile digest, modules, dependencies and exposes or entry. The trusted selection records each pack's SHA-256 digest. Keep the selection and packs private.
- [The release job](link.mjs) reads those packs and uses a frozen installation of the dependencies. The linker checks the lockfile and module references. The publisher must check package versions, peer dependencies and share scopes. This experiment uses one compatible installation per example.
- The job groups selected feature imports and combines the styles into the entry stylesheet. Use the existing composer for incompatible package resolutions, runtime-only targets or deferred styles.
- The adapters specialize known imports. Angular compiles templates ahead of time and links partial declarations. React can defer the inspector and product implementation. TanStack resolves its finite remote list. SSR specializes the stable product and hydrates the server markup. The server bundles its components. These checks do not measure a Fastify process or network calls between server modules.
- The linked and native builds use different bundler pipelines. A smaller result can reflect chunk boundaries, compiler choices and deferred work. The inspector and direct visits have separate measurements. The shopping result does not describe every route.

## Build the previews

Use the [preview setup](../README.md) to prepare the reviewed checkout and deploy its controls. Keep Zephyr enabled. Retain the frozen installations, SSR client builds, stable remote records and server deployment file. Assemble the native and classic records into `controls.json`. An earlier complete index for the same commit also works. The builder ignores its composed entries.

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
