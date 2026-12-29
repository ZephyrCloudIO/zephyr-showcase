# Can a release linker keep the React overhead below 0.5%?

**Yes in a local experiment with three React storefronts. The deployed composer still exceeds the target in all seven stores.** This experiment compiles each exposed module separately. It links the selected modules before final minification. The deployed Worker receives most modules after minification.

Keep the [live comparison](../../README.md) as the release measure. The local study uses one checkout, a fixed set of remote versions and one dependency tree per app. It cannot approve a PR or establish a page speed improvement.

## What the live numbers mean

The mixed host sent **85,664 bytes** through checkout. The Vite monolith sent 78,014 bytes. The Webpack monolith sent 84,435 bytes. That gives **+9.8% and +1.5% for the same delivery**. Vite remains the reference because it builds the host.

All sizes below count JavaScript responses compressed separately with Brotli quality 4. Pairs show initial load / cumulative through checkout. The last column gives the minimum reduction for a strict upper limit of 0.5% above native. The test uses `200 × candidate < 201 × native` before rounding.

| Storefront | Live gap, bytes | Bytes to remove |
|---|---:|---:|
| React · Rsbuild | 4,198 / 3,689 | 3,789 / 3,277 |
| React · mixed, Vite | 7,566 / 7,650 | 7,179 / 7,260 |
| React · Webpack | 6,748 / 6,221 | 6,355 / 5,825 |
| React SSR | 11,082 / 11,082 | 10,710 / 10,710 |
| TanStack Router | 36,227 / 35,709 | 35,671 / 35,151 |
| Angular · Rspack | 309,858 / 309,858 | 309,521 / 309,521 |
| Angular · Vite | 270,605 / 270,605 | 270,276 / 270,276 |

The [live entry analysis](../results/ad0f310ad5a4f1770d09acac6088dceb93ee3fea/6377520c7/) accounts for 3,176 of the 3,689 extra Rsbuild bytes. The mixed entry accounts for 5,918 of 7,650. The Webpack entry accounts for 5,861 of 6,221. Each entry includes the framework, startup code and local dependencies. Removing loader code alone leaves the compiler differences.

## What happens during a build

1. **Federation** defines remote names, exposes and shared packages. The classic bundler emits its own runtime and chunks. The With TAP adapters read the build settings and call the edge packer separately.
2. **Packing** compiles application sources again with esbuild. The native monolith uses its own production compiler. The packer converts most minified ES module chunks into CommonJS factories. The static factory boundaries hide individual statements from later optimization.
3. **Composition** selects versions and resolves shared dependencies. The graph can discard entire factories. A retained factory can still contain unused exports, conversion helpers and code for other screens. The browser loader must also register and evaluate the selected factories.
4. **Delivery** compresses responses independently. Several small responses can cost more than one combined response. Eager grouping can also move a feature into the first download. A later request for a small export wrapper can hide this error.

At With TAP revision `6377520c7`, see `packages/zephyr-edge-packer/src/compilation.ts` and `build.ts`, `packages/zephyr-edge-contract/src/types.ts` and `runtime.ts`, and `packages/zephyr-edge-wasm/rust/src/graph_solver.rs`. The [Worker headers](../results/ad0f310ad5a4f1770d09acac6088dceb93ee3fea/6377520c7/observed.json) show `barrels=0` and `swcDropped=0` for all seven runs. The packer marks the emitted factories with `isBarrel: false` and `sideEffects: true`. Preserve the original module structure so the solver can identify re-exports and their dependencies. Do not mark unknown modules as free of side effects.

The solver permits up to 1,024 bytes of initial waste in one grouping decision. This threshold and the compressed page budget measure different things.

## Local experiment

[Inputs](inputs.mjs) reads the measured Git revision. It compiles 27 exposed modules from 16 remote snapshots as ES modules. Each module retains its imports. The test records the snapshot, application ID, source hash and emitted hash. The snapshot identifies the source revision. The test does not download the deployed pack.

[The linker](emit.mjs) resolves literal host imports to the compiled modules. It checks each hash and requires all nine exposes per host. It uses the With TAP packer hook to capture ES modules before factory conversion. It starts the host with a static import. The final pass uses Rolldown to link and minify the graph. It groups static dependencies and features that the first screen already requests.

Both local variants use the same compiler, dependency installation, CSS processing and chunk policy. For Rsbuild and Webpack both also bypass the shared re-export of ProductDetail. Otherwise the initial download can contain the implementation. The test checks for a component string before and after product selection. It checks the inspector and the alternate design after checkout.

### Results

The [recorded run](study.json) used Chromium 161.0.8219.4, esbuild 0.28.2 and Rolldown 1.5.1. All 18 local journeys matched the saved native markup and screenshot hashes at both checkpoints. A second run of the final six journeys reproduced the JavaScript sizes and file sets.

| Storefront | Original native | Matched native | Linked | Gap to original | Gap to matched |
|---|---:|---:|---:|---:|---:|
| React · Rsbuild | 81,893 / 82,402 | 77,722 / 78,196 | 77,818 / 78,292 | -4.976% / -4.988% | +0.124% / +0.123% |
| React · mixed, Vite | 77,553 / 78,014 | 76,592 / 77,082 | 76,889 / 77,374 | -0.856% / -0.820% | +0.388% / +0.379% |
| React · Webpack | 78,749 / 79,276 | 77,666 / 78,140 | 77,739 / 78,213 | -1.283% / -1.341% | +0.094% / +0.093% |

### Which build steps matter?

These values cover checkout. Each column uses the same host and the same remote modules. The first build emits browser ES modules with esbuild. The second keeps the intermediate modules unminified and uses Rolldown for final linking and minification. The third also groups code by when the storefront needs it.

| Storefront | esbuild | Final link | With grouping | JS requests at each step |
|---|---:|---:|---:|---:|
| React · Rsbuild | 81,478 | 78,265 | 78,292 | 12 → 9 → 4 |
| React · mixed, Vite | 80,866 | 78,381 | 77,374 | 13 → 10 → 3 |
| React · Webpack | 81,522 | 78,251 | 78,213 | 13 → 10 → 3 |

The final link saved 2,485 to 3,271 bytes. Grouping saved 1,007 bytes on mixed React and 38 on Webpack. It added 27 bytes on Rsbuild and removed five requests. These differences include changes to chunk names and compression. They do not measure the isolated cost of a particular loader.

The inspector and design checks added 974 bytes on Rsbuild, 346 on mixed React and 958 on Webpack. The matched controls added 86, 0 and 0 bytes respectively. The shopper budget excludes those actions. The two local variants sent equal CSS totals for each store.

An earlier run placed temporary inputs relative to the report directory. This changed intermediate paths and shifted final sizes by up to 148 bytes. The runner now fixes the input location within the measured checkout. The earlier Rsbuild grouping cost was 19 bytes. The table uses the reproducible run.

### Scope of the result

- The unchanged native deployment answers the product question. The second, local monolith isolates the cost that remains with a common toolchain. Its bundler differs from the production native bundler.
- The study adapts the host entry and loads inspector configuration on demand. Rsbuild and Webpack show the pinned remote URLs. Mixed React retains its development entry display. The inspector and design switch still download code after checkout.
- The experiment uses fixture-specific declarations and known first-screen imports. It resolves shared code from one frozen installation. It does not test version conflicts, runtime overrides, remote failures, independent updates or Worker cache behavior.
- The local runs use one stylesheet per app. The JS limit excludes CSS, HTML, images and HTTP headers. The report records CSS separately. No timing result comes from loopback.

## How to use this in deployment

1. Emit a private, versioned ES module artifact alongside the existing pack for each independent release. Record imports, exports, package identities, side effects, CSS, assets and dynamic boundaries.
2. Resolve the exact host and remote versions with the existing selection rules. Include share scopes, singleton choices, public definitions and feature conditions. Reject incompatible graphs.
3. Link the selected graph in a build job when the selection changes. Preserve evaluation order, live bindings, lazy code, CSS order and error handling. Split the inspector from shopper code. Cache by artifact digests, selection, compiler versions and options.
4. Serve verified immutable output from the Worker. Keep the current delivery path for overrides and unsupported graphs. Record the actual mode. A fallback cannot qualify as a successful linked result.
5. Change one remote without rebuilding the host. Verify the new selection, rollback, cache isolation and failure handling. Rerun all 23 live variants before accepting a release.

### Remaining work by framework

- **React** should resolve the shared React subpaths once. Preserve the imports for the selected renderer and each package's peer dependencies. Keep the inspector usable on demand. Verify the complete page transfer too. For example, the native Webpack build emits a separate logo while the edge packer can inline the SVG.
- **SSR** waits for all five containers before hydration. The composed client makes ten script requests and native makes one. Test a single initial graph for the selected product. Use the same product version for server rendering and hydration. Preserve the fallback when the client cannot load a component.
- **TanStack Router** sends 59,948 bytes in the shared response. The native group sends 33,665. Earlier Rsdoctor evidence found no Seroval module in the native profile. Removing its byte range from the earlier composed response saved 21,600 bytes on recompression. That estimate does not prove the code is safe to remove. Trace export use and retest all direct routes.
- **Angular** needs ahead-of-time compilation and linking for partial declarations. The [current adapter](../adapters/build.mjs) loads the compiler in the browser. Removing that import alone would break the application. Preserve the production compiler settings and verify that Rspack and Vite both remove development checks. Prune unused framework exports after linking.

## Reproduce

Use Node 26 and the repository pnpm version. Install dependencies in an accessible With TAP checkout at `6377520c7dbd0f36f2b697ed47b5d15714b8badf`. Set `WITH_TAP_DIR` to its absolute path. Set `MEASURED_CHECKOUT` to a clean showcase checkout at `ad0f310ad5a4f1770d09acac6088dceb93ee3fea`. Start in the showcase tree containing this study and the saved live results.

```sh
lab="$PWD/module-federation/benchmark/link-study"
pnpm --filter @zephyr-examples/scripts install --frozen-lockfile
pnpm -C scripts exec playwright install chromium
cd "$MEASURED_CHECKOUT"
for app in react-rsbuild react-webpack react-vite-rspack-webpack
do
  pnpm -C "module-federation/baseline/$app" install --frozen-lockfile
done
NODE_ENV=production WITH_TAP_DIR="$WITH_TAP_DIR" node "$lab/run.mjs" --stages
```

Omit `--stages` to run only the final pair for each storefront. The runner writes screenshots and `study.json` under `test-results/link-study`. It checks the browser version, normalized markup and full-page screenshot hashes against the stored live controls. It fails if the final result misses either size limit at either checkpoint. Use the same OS and fonts for pixel comparisons.
