# Linking ES module packs before delivery

**All seven linked storefronts stayed below 0.5% additional JavaScript at both checkpoints.** Six were smaller than their primary native builds. React SSR added 185 Brotli bytes at each checkpoint. The test limits additional bytes. A smaller release passes even if its absolute difference exceeds 0.5%.

We compared [23 immutable previews](previews.json) for storefront commit `ad0f310ad5a4f1770d09acac6088dceb93ee3fea` with With TAP linker `bb2878477e61d1510a34e6e33b5ee11dc131968f`. This result covers this source revision and these deployments. CI must check the reviewed PR commit separately.

## What changed

The [previous Worker](../6377520c7/) composed factory bundles during a request. This run rebuilt 43 private ES module packs from the matching federated sources. It reused all 16 native and classic control deployments. Their median JS bytes matched the previous run at both checkpoints. The linked builds use esbuild 0.28.2 and Rolldown 1.5.1. A release job selects one host and its pinned remotes before final optimization. The Worker serves the selected release.

The [release adapter](../../../release/) specializes the showcase imports and the stable SSR selection. Angular compiles templates and partial declarations before delivery. React can defer inspector code and product details. Each linked build has its own chunk layout. These effects contribute to the measured differences. The results do not isolate the linker from compiler choices or changes in when code loads.

We [checked 159 public files](verified.json) and rebuilt each client from the selected packs without the application source tree. The file digests matched. The HTML check accounts for the import map that Zephyr adds. The Worker serves its own shell with pinned client URLs. The [SSR renderer](ssr-deployment.json) uses the stable product and the same bundled server components as the controls. This comparison excludes Fastify and network calls between server components.

## Verified results

23 variants passed parity. Chromium made 12 direct route visits and 158 timed visits. 0 of 18 comparisons exceeded or equaled the 0.5% overhead limit.

The gap is linked JavaScript minus native JavaScript. Negative values mean the linked release was smaller. All sizes are median Brotli bytes.

| Storefront | Native build | Native initial | Linked initial | Initial gap | Native checkout | Linked checkout | Checkout gap |
|---|---|---:|---:|---:|---:|---:|---:|
| angular-rspack | rspack | 67,457 | 62,817 | -4,640 (-6.878%) | 67,457 | 62,817 | -4,640 (-6.878%) |
| angular-vite | vite | 65,864 | 62,825 | -3,039 (-4.614%) | 65,864 | 62,825 | -3,039 (-4.614%) |
| react-rsbuild | rsbuild | 81,893 | 76,903 | -4,990 (-6.093%) | 82,402 | 77,354 | -5,048 (-6.126%) |
| react-vite-rspack-webpack | vite | 77,553 | 74,186 | -3,367 (-4.342%) | 78,014 | 74,636 | -3,378 (-4.330%) |
| react-vite-rspack-webpack | rspack | 77,634 | 74,186 | -3,448 (-4.441%) | 78,155 | 74,636 | -3,519 (-4.503%) |
| react-vite-rspack-webpack | webpack | 83,901 | 74,186 | -9,715 (-11.579%) | 84,435 | 74,636 | -9,799 (-11.605%) |
| react-webpack | webpack | 78,749 | 76,864 | -1,885 (-2.394%) | 79,276 | 77,315 | -1,961 (-2.474%) |
| ssr-runtime-remotes | vite | 74,463 | 74,648 | +185 (+0.248%) | 74,463 | 74,648 | +185 (+0.248%) |
| tanstack-router-rsbuild | rsbuild | 111,241 | 106,167 | -5,074 (-4.561%) | 111,759 | 106,635 | -5,124 (-4.585%) |

## Requests and timings

Pairs show initial and cumulative checkout values. Times show median / minimum / maximum in milliseconds. Inspector bytes are additional JavaScript after checkout.

| Storefront | Mode | JS bytes | JS requests | All requests | Ready | LCP | Checkout click to confirmation | Inspector bytes |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| angular-rspack | rspack | 67,457 / 67,457 | 11 / 11 | 28.5 / 35.5 | 2470 / 1519 / 6562 | 2972 / 1068 / 8532 | 86 / 83 / 86 | 0 |
| angular-rspack | classic | 390,576 / 390,576 | 26 / 26 | 49 / 56 | 6331 / 1844 / 13692 | 7394 / 2116 / 15204 | 85 / 84 / 86 | 0 |
| angular-rspack | composed | 62,817 / 62,817 | 6 / 6 | 22 / 29 | 5473 / 1268 / 9732 | 7884 / 2024 / 14520 | 85 / 83 / 86 | 0 |
| angular-vite | vite | 65,864 / 65,864 | 11 / 11 | 27 / 34 | 6500 / 864 / 8097 | 8308 / 1496 / 10768 | 84 / 83 / 85 | 0 |
| angular-vite | classic | 416,234 / 416,234 | 52 / 52 | 74 / 81 | 13463 / 4949 / 25749 | 14606 / 5752 / 28908 | 84 / 83 / 86 | 0 |
| angular-vite | composed | 62,825 / 62,825 | 6 / 6 | 22 / 29 | 8516 / 1058 / 17142 | 11130 / 1504 / 19812 | 84 / 83 / 85 | 0 |
| react-rsbuild | rsbuild | 81,893 / 82,402 | 9 / 10 | 25 / 35 | 7181 / 2988 / 7960 | 8170 / 7256 / 12892 | 67 / 66 / 68 | 148 |
| react-rsbuild | classic | 298,110 / 298,869 | 17 / 18 | 39 / 49 | 13638 / 9770 / 14806 | 16190 / 12372 / 18188 | 67 / 66 / 68 | 36,370 |
| react-rsbuild | composed | 76,903 / 77,354 | 2 / 3 | 18 / 26 | 9180 / 8316 / 9688 | 13120 / 11036 / 17116 | 67 / 66 / 68 | 939 |
| react-vite-rspack-webpack | vite | 77,553 / 78,014 | 9 / 10 | 25 / 35 | 2537 / 1000 / 9506 | 4140 / 1760 / 11688 | 68 / 67 / 69 | 0 |
| react-vite-rspack-webpack | rspack | 77,634 / 78,155 | 9 / 10 | 26 / 37 | 3430 / 1497 / 8657 | 3544 / 1140 / 8652 | 67 / 67 / 68 | 0 |
| react-vite-rspack-webpack | webpack | 83,901 / 84,435 | 9 / 10 | 25 / 35 | 2665 / 849 / 7616 | 2450 / 980 / 6996 | 67 / 64 / 68 | 0 |
| react-vite-rspack-webpack | classic | 301,322 / 303,360 | 41 / 43 | 61 / 73 | 5155 / 3982 / 27971 | 4544 / 2748 / 38652 | 68 / 65 / 71 | 0 |
| react-vite-rspack-webpack | composed | 74,186 / 74,636 | 2 / 3 | 19 / 28 | 2864 / 1128 / 13747 | 4222 / 1760 / 14776 | 67 / 67 / 68 | 328 |
| react-webpack | webpack | 78,749 / 79,276 | 9 / 10 | 28.5 / 41.5 | 1197 / 547 / 2130 | 1376 / 536 / 2304 | 68 / 66 / 75 | 0 |
| react-webpack | classic | 255,471 / 256,249 | 16 / 17 | 42.5 / 57 | 1618 / 1219 / 3822 | 1508 / 1060 / 4336 | 67 / 64 / 68 | 0 |
| react-webpack | composed | 76,864 / 77,315 | 2 / 3 | 18 / 28 | 1019 / 603 / 4688 | 1606 / 892 / 5268 | 67 / 66 / 67 | 795 |
| ssr-runtime-remotes | vite | 74,463 / 74,463 | 1 / 1 | 18 / 25 | 741 / 431 / 858 | 768 / 552 / 1044 | 67 / 65 / 68 | 0 |
| ssr-runtime-remotes | classic | 280,553 / 280,553 | 16 / 16 | 38 / 45 | 1335 / 685 / 1652 | 888 / 512 / 968 | 68 / 66 / 69 | 0 |
| ssr-runtime-remotes | composed | 74,648 / 74,648 | 1 / 1 | 18 / 25 | 716 / 453 / 1195 | 764 / 524 / 1196 | 67 / 66 / 78 | 729 |
| tanstack-router-rsbuild | rsbuild | 111,241 / 111,759 | 11 / 12 | 28.5 / 70 | 1029 / 443 / 1648 | 828 / 472 / 2264 | 67 / 67 / 135 | 0 |
| tanstack-router-rsbuild | classic | 333,434 / 334,191 | 20 / 21 | 45 / 86 | 1831 / 1002 / 2648 | 1826 / 740 / 4384 | 67 / 66 / 68 | 0 |
| tanstack-router-rsbuild | composed | 106,167 / 106,635 | 2 / 3 | 18 / 39 | 955 / 561 / 1289 | 1400 / 716 / 1940 | 67 / 65 / 86 | 0 |

## Timing limits and interrupted attempts

The same runner used Chromium 161.0.8219.4 and Node 26.4.0. Node was below the With TAP workspace requirement of 26.15.1. Each timed visit used a fresh browser context. The CDN could remain warm. Two rotations gave six visits per mode, or ten for the mixed storefront. Every accepted visit for each mode delivered the same JS bytes at each checkpoint. The [samples and statistics](results.json) include CSS, transfer sizes, script time and timing ranges.

All seven linked storefronts had a lower median time to readiness than classic federation. Four took longer than their primary native build. For example, linked Angular Vite took 1,058–17,142 ms to become ready. Network conditions varied during this run. Compare the medians and ranges within each storefront. These measurements cannot establish a general speed advantage.

- The first TanStack inspector request returned HTTP 500. The replacement Worker serves the pinned manifest directly. The runner compares its bytes with the classic host.
- One attempt failed to fetch metadata for the mixed Webpack control. The complete [parity check](parity.json) passed after a restart. It included both screenshots and normalized markup, the inspector, design changes, checkout and 12 direct route visits.
- The native Angular Rspack design control missed the original five-second assertion timeout. We discarded the first five timed visits. We retained the successful parity evidence for the same pins and Chromium build. We applied a 30-second assertion timeout to all timed variants.
- The classic Angular Vite design control missed that timeout during round five. We discarded the 12 completed visits for that storefront and repeated both rotations. We retained the complete Angular Rspack rotation. The other six storefronts ran in sequence. We verified all deployment manifests again after sampling. The 158 accepted visits exclude the interrupted attempts. These timings describe successful visits only.

## Repeat the comparison

Use the [benchmark guide](../../../README.md) to install the runner and Chromium. Set `MEASURED_CHECKOUT` to a checkout of the storefront commit above. Start in the repository that contains this report. The recorded preview versions must still be available.

```sh
B="$PWD/module-federation/benchmark"
cd "$MEASURED_CHECKOUT"
PINS="$B/results/$(git rev-parse HEAD)/bb2878477/previews.json"
mkdir -p test-results/benchmark
cp "$PINS" test-results/benchmark/previews.json
node "$B/run.mjs" --pins "$PINS" --output test-results/benchmark
node "$B/release/review.mjs" test-results/benchmark
```

Use `--public` on the runner to measure only the native and classic controls. The review command requires the full matrix. Creating new linked versions requires access to the pinned With TAP packer and authorized preview projects. See the [release instructions](../../../release/) and the [interactive comparison](gap.html).
