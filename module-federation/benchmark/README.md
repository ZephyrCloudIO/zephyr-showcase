# Storefront benchmark

The [comparison](../README.md) uses seven storefronts. Each has one classic and one composed deployment. Nine native builds bring the required total to **23**. The two extra builds use the mixed React app's source with Rspack and Webpack.

Use the [paired size check](release/#compare-both-clients-with-the-same-optimizer) to measure the gap with the same optimizer on both sides. Keep the original production builds in the live matrix. The local check cannot approve a release.

The [release linker](release/) creates private ES module packs and links them before deployment. With TAP builds must retain the private expose records in `test-results/benchmark/inputs/` and the local build outputs. Use that guide for the linked comparison. The request-time composer procedure below remains available for factory packs. Each full run must use one composition strategy across all seven examples.

The [React link study](link-study/) tests a different build sequence locally. It cannot satisfy the preview gate.

## Local checks

Run commands from the repository root with Node 26 and the repository's pnpm version.

```sh
pnpm --filter @zephyr-examples/scripts install --frozen-lockfile
pnpm -C scripts exec playwright install chromium
pnpm -C scripts sync-baselines --check
node --test module-federation/benchmark/*.test.mjs
```

The [standalone guide](../baseline/) describes the individual builds. After you build all nine variants, run `node module-federation/benchmark/smoke.mjs`. This serves the local output, checks the purchase journey in Chromium and compares the three mixed builds. It starts Fastify for the server-rendered app. It also checks that Chromium records the final byte count for a delayed response. Local checks cannot produce a publishable benchmark.

## Prepare isolated previews

A trusted maintainer must approve the exact commit before a build uses deployment credentials. Keep credentials out of fork jobs and browser tests. Use a disposable checkout of the reviewed commit and a separate Zephyr preview project.

1. Install the scripts package with the command above.
2. Set `BENCHMARK_PREVIEW_PROJECT` to the assigned project name. It must start with `benchmark-`.
3. For composition, set `WITH_TAP_DIR` to an installed With TAP checkout at the [adapter revision](adapters/with-tap.mjs). Omit it for public builds.
4. Run `node module-federation/benchmark/publish.mjs` in the authorized Zephyr build environment. This command uploads builds. It temporarily replaces build configuration in that checkout.
5. Keep `preview-builds.json`, the two Fastify bundles and `ssr-runtime-remotes/host/server/zephyr-deployment.json`. Do not publish a partial file.

The publisher uses the Zephyr agent's deployment records. It checks the commit and the new snapshot ID. It builds remotes before the host and resolves explicit versions. It checks the host manifest against the actual remote origins. With TAP builds must also upload a graph and module pack.

## Check the request-time composer

The [build adapter](adapters/build.mjs) adds the Angular compiler to the edge pack. The pack contains partial Angular declarations. Count the compiler in the JavaScript totals. The Vite adapter also resolves the inspector entry from the page origin because a composed factory has no module URL.

The [composition adapter](adapters/compose.mjs) reads the deployed host and remote versions. It runs the pinned Worker in memory. For SSR, it reads the stable product from the Fastify deployment record. The Vite manifest alone cannot identify these runtime dependencies.

Run this check from the showcase root after the uploads finish. It prints each composition hash and bundle count.

```sh
node --input-type=module <<'JS'
import { readFileSync } from 'node:fs';
import { composePreview } from './module-federation/benchmark/adapters/compose.mjs';
import { examples } from './module-federation/benchmark/matrix.mjs';

const read = path => JSON.parse(readFileSync(path, 'utf8'));
const builds = read('preview-builds.json');
const server = read('module-federation/ssr-runtime-remotes/host/server/zephyr-deployment.json');
for (const name of Object.keys(examples)) {
  const { classic } = builds.examples[name];
  const output = await composePreview(process.env.WITH_TAP_DIR, name, classic, server);
  console.log(name, output.manifestHash, output.bundles.size);
}
JS
```

Static snapshots of these bundles can measure JavaScript size. They omit live composition costs and cannot pass the Worker delivery check.

## Connect the deployed services

The publisher uploads static clients and remotes. Provision HTTPS endpoints for server rendering and the With TAP Worker separately. A local fixture cannot verify edge delivery.

Only the SSR storefront needs a server render. Its static demo cannot verify hydration. Use the same renderer and resources across all three modes.

**Cloudflare Workers.** For the live comparison, each Worker renders React on every request. The server bundle includes the exposed components from the pinned stable release. The classic browser still loads the five deployed remotes. The composed browser uses the Worker shell with the same server markup and serialized state. This setup excludes the time to resolve and load federation containers on a Node server.

Use a separate Worker version URL for each variant. Record the Worker version ID and the Zephyr client URL. Check the composition hash against the pinned graph. If Zephyr serves the composed assets, compare every bundle with the Worker output.

**Fastify on Node 26.** To include server-side remote loading, deploy these bundles on separate immutable HTTPS origins. Report this as a separate run.

- `module-federation/baseline/ssr-runtime-remotes/dist-server/server.mjs` needs `CLIENT_ORIGIN` from the Vite upload. Set `HOST` and `PORT` for the server.
- `module-federation/ssr-runtime-remotes/host/dist-server/server.mjs` embeds the pinned versions. Set `CANDIDATE_PERCENT=0`. Leave the selector and preview overrides unset.

For a full comparison, the protected With TAP environment must compose the exact classic snapshots for each example. Record the actual composition manifest hash and deployed versions. A missing graph, unsupported example, client-only SSR page or fallback to classic delivery blocks the full run.

Supply a `services.json` deployment record with these fields.

| Field | Value |
|---|---|
| `commit` | Full Git commit of the reviewed showcase checkout |
| `ssr.vite`, `ssr.classic` | Each has the renderer `url` and the deployed `clientSnapshot` |
| `composed[example]` | Worker `url`, `commit`, `version`, `snapshot`, `adapterRevision`, `manifestHash`, `hostSnapshot` and sorted `remoteSnapshots` |
| `composed["ssr-runtime-remotes"].client` | Origin of the composed SSR client |

If the page loads scripts from another origin, set `client` to the pinned Zephyr origin. Use HTTPS origins without a trailing slash. The [matrix](matrix.mjs) defines the example keys. Derive each record from its deployment. Do not put credentials or signed URLs in the record.

Run `node module-federation/benchmark/assemble.mjs` to validate the records and write `<commit>.json`. For a public comparison, omit the composed entries and add `--public`. The public run still needs both server-rendered variants.

## Verify the matrix

Set the repository variable `BENCHMARK_PREVIEWS` to the HTTPS directory of approved, read-only indexes. Only the trusted preview publisher should write there. Publish the reviewed commit's complete index at `<directory>/<commit>.json`. The repository variable contains no credential.

The PR job runs public checks before it reads the index. A missing index fails the job. For a fork, a maintainer reviews the exact commit and prepares its preview outside the fork. Rerun the job after approval. A new commit requires a new index. The existing `all-examples` job requires this check.

To verify locally, check out that commit. Save its index as `previews.json`. Run these commands from the repository root.

```sh
node module-federation/benchmark/run.mjs --pins previews.json --parity
node module-federation/benchmark/run.mjs --pins previews.json
```

Append `--public` to either command to compare only native and classic delivery. CI never uses this option for the merge gate.

Chromium compares normalized markup and full-page screenshots at readiness and after checkout. It decodes the images and waits for fonts. It excludes generated Angular attributes, asset URLs and the SSR release controls from the markup comparison. The Angular inspector keeps its deployment URLs in the closed dialog. The comparison preserves module names and exposes while normalizing those URLs.

The tests also exercise the inspector, design changes and four direct router visits. The TanStack inspector reads the host manifest after checkout. Serve the pinned classic manifest at `/mf-manifest.json` for that request. The runner compares its contents and rejects any federation entry during the composed shopping journey.

## Review measurements

Run **Measure storefront previews** on demand at a commit with approved deployments. Each example runs twice through every possible starting position. This gives six cold browser contexts per mode, or ten for the mixed app. The CDN cache can remain warm. All variants use the same runner and viewport.

The workflow saves screenshots, `parity.json`, `results.json` and `table.md` in the workflow artifact. The local output directory is `test-results/benchmark`. Measurements include initial and cumulative checkout bytes, request counts, script time, LCP, storefront readiness and the time from checkout click to order confirmation. The collector waits up to 15 seconds for pending transfers before it totals the bytes. A failed or incomplete response invalidates the run. Inspector and direct-route evidence stays in the parity report.

Review the raw samples, medians, minima, maxima, browser version and deployment records. Keep all verified rows, including regressions. Copy the reviewed report into `benchmark/results/<commit>/` and update the [comparison](../README.md). If you use the same storefront commit again, save the new report under `benchmark/results/<commit>/<composer-revision>/`. Keep the earlier report and its deployment records. Never substitute a local run for a missing deployed measurement.
