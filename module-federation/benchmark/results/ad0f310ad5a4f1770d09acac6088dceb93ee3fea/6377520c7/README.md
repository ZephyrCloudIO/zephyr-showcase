# How close is composed JavaScript to a native monolith?

**All 23 variants passed the live HTTPS browser comparison.** The merge gate still requires the reviewed commit to pass CI. Each storefront matched its native reference in normalized markup and full-page screenshots at both checkpoints.

## What changed

The host builds its loader table from the remaining requests after the Worker removes disabled features. It uses a shorter lookup when every import returns a module namespace. The bootstrap also defines the export getters for matching feature modules. Each module still supplies its own getters.

We reused the host, remote, native and classic versions from the [previous run](../726c48f14/). The composer and preview Worker versions changed. The [seven builds](emitted.json) each emitted the same number of scripts as before. [Compare the two runs](delta.html).

## Before and after

All pairs show the previous result followed by the optimized result. We compressed each decoded JS response separately at Brotli quality 4. The values are bytes. The request counts and percentage gaps include checkout. Mixed React uses the Vite monolith as its reference.

| Storefront | Initial JS | Through checkout | Bytes saved | JS requests | Gap to native |
|---|---:|---:|---:|---:|---:|
| Angular · Rspack | 378,111 → 377,315 | 378,111 → 377,315 | 796 | 9 → 9 | +460.5% → +459.3% |
| Angular · Vite | 337,109 → 336,469 | 337,109 → 336,469 | 640 | 9 → 9 | +411.8% → +410.9% |
| React · Rsbuild | 86,482 → 86,091 | 86,482 → 86,091 | 391 | 7 → 7 | +5.0% → +4.5% |
| React mixed | 86,052 → 85,119 | 86,671 → 85,664 | 1,007 | 13 → 13 | +11.1% → +9.8% |
| React · Webpack | 86,130 → 85,497 | 86,130 → 85,497 | 633 | 6 → 6 | +8.6% → +7.8% |
| React SSR | 86,441 → 85,545 | 86,441 → 85,545 | 896 | 10 → 10 | +16.1% → +14.9% |
| TanStack Router | 148,260 → 147,468 | 148,260 → 147,468 | 792 | 10 → 10 | +32.7% → +32.0% |

The seven checkout journeys used the same number of JavaScript requests as before. All 16 native and classic controls delivered the same median JavaScript bytes as before at both checkpoints. Of 46 screenshots, 46 also matched the previous run byte for byte. Each optimized storefront matched its native reference in this run.

### How much did the bootstrap save?

| Storefront | Raw boot bytes saved | Brotli boot bytes | Boot saved | Other JS saved | Remaining entry gap |
|---|---:|---:|---:|---:|---:|
| Angular · Rspack | 848 | 307,918 → 307,490 | 428 | 368 | 275,818 |
| Angular · Vite | 1,009 | 277,724 → 277,603 | 121 | 519 | 243,174 |
| React · Rsbuild | 973 | 72,039 → 72,015 | 24 | 367 | 3,176 |
| React mixed | 932 | 73,437 → 73,239 | 198 | 809 | 5,918 |
| React · Webpack | 925 | 80,974 → 80,705 | 269 | 364 | 5,861 |
| React SSR | 781 | 79,707 → 79,493 | 214 | 682 | 5,030 |
| TanStack Router | 955 | 72,241 → 72,048 | 193 | 599 | 8,908 |

All columns except raw bytes use Brotli quality 4. We measured each response separately. Across one checkout per storefront, the boot files saved 1,447 bytes. The other loaded scripts saved another 3,708 bytes. The new export helper runs in the host, so some savings appear in other files.

The entry gap includes the boot file and local startup files minus the equivalent native entry and vendor files. The local startup files kept the same hashes. Other scripts include the TanStack router bundle, which shrank from 60,030 to 59,948 bytes. See the [per-file sizes and hashes](breakdown.json). React Rsbuild did not load the alternate design file during checkout. We matched the raw and compressed totals to Chromium for both runs.

### Browser timings before and after

Each pair shows median milliseconds. The detailed timing table below includes the range for this run. LCP means largest contentful paint.

| Storefront | Ready | LCP | Script through checkout | Order confirmation |
|---|---:|---:|---:|---:|
| Angular · Rspack | 1110 → 1170 | 1342 → 1462 | 41 → 42 | 85 → 85 |
| Angular · Vite | 1710 → 1614 | 1490 → 1546 | 48 → 39 | 85 → 84 |
| React · Rsbuild | 1500 → 1368 | 1290 → 1424 | 26 → 22 | 67 → 67 |
| React mixed | 1343 → 1467 | 1196 → 1292 | 31 → 30 | 67 → 68 |
| React · Webpack | 1034 → 1631 | 1208 → 1654 | 35 → 31 | 68 → 67 |
| React SSR | 916 → 1020 | 882 → 1104 | 18 → 18 | 67 → 68 |
| TanStack Router | 1347 → 1339 | 1308 → 1222 | 34 → 33 | 68 → 67 |

The previous run had 20 Worker cache hits across 46 composed visits. This one had 16. The runs used the same machine and browser at different times. Network conditions and cache state can change. Treat the timing differences as observations.

React Webpack had the largest readiness regression. Its median rose from 1,034 to 1,631 ms. The Worker cache served one of six visits, down from two. The unchanged native build rose from 422 to 614 ms. Classic federation rose from 1,157 to 1,505 ms. These controls also slowed down, so this run cannot isolate the effect of the code change on readiness.

## JavaScript in Brotli KiB

Read each pair as initial load / cumulative through checkout. The gap equals composed minus native. Savings compare composition with classic federation.

| Storefront | Native | Classic | Composed | Gap to native | Saved vs. classic |
|---|---:|---:|---:|---:|---:|
| Angular · Rspack | 65.9 / 65.9 | 381.4 / 381.4 | 368.5 / 368.5 | +302.6 KiB (+459.3%) / +302.6 KiB (+459.3%) | 3.4% / 3.4% |
| Angular · Vite | 64.3 / 64.3 | 406.5 / 406.5 | 328.6 / 328.6 | +264.3 KiB (+410.9%) / +264.3 KiB (+410.9%) | 19.2% / 19.2% |
| React · Rsbuild | 80.0 / 80.5 | 291.1 / 291.9 | 84.1 / 84.1 | +4.1 KiB (+5.1%) / +3.6 KiB (+4.5%) | 71.1% / 71.2% |
| React mixed · Vite | 75.7 / 76.2 | 294.3 / 296.3 | 83.1 / 83.7 | +7.4 KiB (+9.8%) / +7.5 KiB (+9.8%) | 71.8% / 71.8% |
| React mixed · Rspack | 75.8 / 76.3 | 294.3 / 296.3 | 83.1 / 83.7 | +7.3 KiB (+9.6%) / +7.3 KiB (+9.6%) | 71.8% / 71.8% |
| React mixed · Webpack | 81.9 / 82.5 | 294.3 / 296.3 | 83.1 / 83.7 | +1.2 KiB (+1.5%) / +1.2 KiB (+1.5%) | 71.8% / 71.8% |
| React · Webpack | 76.9 / 77.4 | 249.5 / 250.2 | 83.5 / 83.5 | +6.6 KiB (+8.6%) / +6.1 KiB (+7.8%) | 66.5% / 66.6% |
| SSR · Vite | 72.7 / 72.7 | 274.0 / 274.0 | 83.5 / 83.5 | +10.8 KiB (+14.9%) / +10.8 KiB (+14.9%) | 69.5% / 69.5% |
| TanStack Router · Rsbuild | 108.6 / 109.1 | 325.6 / 326.4 | 144.0 / 144.0 | +35.4 KiB (+32.6%) / +34.9 KiB (+32.0%) | 55.8% / 55.9% |

The mixed example uses Vite as its primary reference. The Rspack and Webpack rows reuse the same classic and composed measurements. Angular composition needed the runtime compiler for partially compiled libraries. Its cost is included. This test does not isolate the cost of tree shaking from differences between compilers.

## Evidence and limitations

- An initial Angular Rspack probe returned a graph error. The first upload attempts for Angular Rspack, SSR and TanStack Router also failed. We retried those deployments and verified their hashes before opening Chromium. The final run completed all 23 parity checks and 158 timed visits without restarting any rotation.

- We kept the earlier Node version for comparison. With TAP expects Node 26.15.1 or later. The runner used Node v26.4.0 and Chromium 161.0.8219.4 at 1440 × 960. Chromium ran against live HTTPS previews. The run ended at 2026-12-29T00:04:15.083Z. It used showcase commit `ad0f310ad5a4f1770d09acac6088dceb93ee3fea` and With TAP revision `6377520c7dbd0f36f2b697ed47b5d15714b8badf`.
- One local runner opened 158 fresh browser contexts for valid samples. Each mode occupied every order position twice. The mixed example has ten samples per mode. Each other example has six. CDN caches could be warm.
- See [the sample log](samples.log). JavaScript sizes at each checkpoint were constant across repetitions.
- Zephyr served all 23 static clients and 36 pinned remote versions. The With TAP Worker composed the deployed host and remote graphs. We verified 75 bundle files against fresh Worker output and checked 284 deployed files by SHA-256. Zephyr added an import map to each composed HTML file.
- Each composed visit checked the live Worker header and exact manifest hash. Of 46 timed composed visits, 16 were cache hits and 30 composed in the Worker. Browser caches started empty. The Worker and CDN caches could be warm.
- The Worker composes HTML from the pinned Zephyr graphs and serves client bundles from their verified Zephyr snapshots. Some asset requests redirect from the Worker to Zephyr. Counts use Chromium response events and do not count every redirect hop.
- Cloudflare Workers rendered each SSR page per request with React and the stable product source from the same release. The server bundled those components ahead of time. It did not load Node federation containers at request time. The browsers used the pinned native, classic or composed clients. These numbers exclude Fastify and server-side remote loading costs.
- The browser run used a local runner against live deployments. Readiness includes Playwright assertion polling. Treat timings as observations for this runner. They cannot prove a universal speedup. The [observed headers](observed.json) and [fresh bundle checks](rechecked-live.log) record the deployment evidence.
- The Angular inspector stores deployment URLs in a hidden dialog. The comparison normalized these URLs and kept its module names and exposes. The TanStack inspector fetched the exact classic host manifest after checkout. It loaded no federation entry in the composed shopping journey.
- [Parity evidence](parity.json) includes inspector overhead and four direct routes. [Preview versions](previews.json), [file verification](verified.json), [raw measurements](results.json), [CSV](observations.csv) and [before and after data](delta.json) are available.

## Requests and transfer

Counts include all types of requests. Transfer includes encoded responses. CSS uses Brotli quality 4. The two checkpoints use the same session.

| Build | Requests | JS requests | Transfer KiB | CSS KiB |
|---|---:|---:|---:|---:|
| Angular · Rspack · Native rspack | 28.5 / 37.5 | 11 / 11 | 1792.9 / 1796.9 | 4.5 / 4.5 |
| Angular · Rspack · Classic | 49 / 58 | 26 / 26 | 2126.9 / 2131.1 | 4.5 / 4.5 |
| Angular · Rspack · Composed | 25 / 32 | 9 / 9 | 2098.6 / 2101.8 | 4.4 / 4.4 |
| Angular · Vite · Native vite | 27 / 36 | 11 / 11 | 1788.7 / 1792.3 | 4.3 / 4.3 |
| Angular · Vite · Classic | 75.5 / 86 | 52 / 52 | 2161.7 / 2165.3 | 4.3 / 4.3 |
| Angular · Vite · Composed | 25 / 32 | 9 / 9 | 2057.5 / 2060.9 | 4.4 / 4.4 |
| React · Rsbuild · Native rsbuild | 25 / 37 | 9 / 10 | 1803.1 / 1808.6 | 4.3 / 4.3 |
| React · Rsbuild · Classic | 45 / 61.5 | 17 / 18 | 2031.7 / 2037.4 | 4.3 / 4.3 |
| React · Rsbuild · Composed | 23 / 34 | 7 / 7 | 1806.8 / 1811.3 | 4.3 / 4.3 |
| React mixed · Native vite | 26 / 39 | 9 / 10 | 1799.4 / 1804.9 | 4.3 / 4.3 |
| React mixed · Native rspack | 27 / 40 | 9 / 10 | 1801.7 / 1807.2 | 4.4 / 4.4 |
| React mixed · Native webpack | 29 / 45 | 9 / 10 | 1804.6 / 1809.5 | 0.0 / 0.0 |
| React mixed · Classic | 62 / 76.5 | 41 / 43 | 2039.1 / 2046.5 | 4.3 / 4.3 |
| React mixed · Composed | 29.5 / 42 | 12 / 13 | 1810.0 / 1815.5 | 4.3 / 4.3 |
| React · Webpack · Native webpack | 29 / 42 | 9 / 10 | 1803.7 / 1809.2 | 4.5 / 4.5 |
| React · Webpack · Classic | 43.5 / 57 | 16 / 17 | 1990.3 / 1995.9 | 4.5 / 4.5 |
| React · Webpack · Composed | 23.5 / 35 | 6 / 6 | 1806.8 / 1811.4 | 4.5 / 4.5 |
| SSR · Vite · Native vite | 18 / 25 | 1 / 1 | 1797.4 / 1800.7 | 4.5 / 4.5 |
| SSR · Vite · Classic | 38 / 46 | 16 / 16 | 2013.1 / 2016.6 | 4.5 / 4.5 |
| SSR · Vite · Composed | 27 / 41 | 10 / 10 | 1814.0 / 1817.9 | 4.6 / 4.6 |
| TanStack Router · Rsbuild · Native rsbuild | 29 / 77 | 11 / 12 | 1834.4 / 1849.9 | 4.7 / 4.7 |
| TanStack Router · Rsbuild · Classic | 50 / 99 | 20 / 21 | 2069.1 / 2083.4 | 4.7 / 4.7 |
| TanStack Router · Rsbuild · Composed | 27.5 / 44 | 10 / 10 | 1869.5 / 1876.6 | 4.7 / 4.7 |

## Browser timings

Composed pages took longer to become ready than the primary monolith in 7 of 7 examples. They took longer than classic federation in 4 of 7. The median largest contentful paint came later than the primary monolith in 7 of 7. We did not isolate the effects of Worker composition, network latency or redirects.

Milliseconds show median (minimum–maximum). Ready time ends when the storefront checks pass. Checkout time starts with the checkout click and ends at order confirmation. Script time is cumulative. LCP means largest contentful paint. Browser automation adds overhead.

| Build | Ready | Initial LCP | Initial script | Script through checkout | Checkout action |
|---|---:|---:|---:|---:|---:|
| Angular · Rspack · Native rspack | 405 (333–451) | 568 (480–860) | 13 (11–14) | 23 (19–25) | 85 (84–86) |
| Angular · Rspack · Classic | 1009 (980–1089) | 790 (736–1004) | 21 (20–28) | 29 (27–39) | 85 (84–94) |
| Angular · Rspack · Composed | 1170 (759–1398) | 1462 (1000–1680) | 33 (29–42) | 42 (37–52) | 85 (85–87) |
| Angular · Vite · Native vite | 360 (290–432) | 574 (428–684) | 7 (6–11) | 14 (13–18) | 84 (83–85) |
| Angular · Vite · Classic | 1615 (1212–1799) | 1426 (1064–1896) | 25 (18–30) | 32 (25–37) | 84 (84–86) |
| Angular · Vite · Composed | 1614 (1206–1894) | 1546 (1160–1920) | 32 (28–41) | 39 (35–48) | 85 (83–86) |
| React · Rsbuild · Native rsbuild | 464 (297–692) | 522 (424–968) | 15 (14–17) | 21 (19–22) | 67 (67–68) |
| React · Rsbuild · Classic | 1004 (471–1686) | 848 (612–1540) | 25 (21–32) | 30 (26–37) | 68 (66–68) |
| React · Rsbuild · Composed | 1368 (840–1828) | 1424 (944–2124) | 16 (14–20) | 22 (19–25) | 67 (67–68) |
| React mixed · Native vite | 490 (281–1085) | 534 (400–768) | 12 (10–17) | 18 (16–23) | 67 (66–68) |
| React mixed · Native rspack | 1019 (335–1136) | 574 (380–2456) | 20 (15–23) | 26 (20–28) | 67 (66–69) |
| React mixed · Native webpack | 535 (405–1100) | 650 (492–760) | 17 (15–24) | 23 (20–30) | 67 (67–69) |
| React mixed · Classic | 1769 (1132–1846) | 1068 (960–1544) | 24 (21–30) | 30 (26–36) | 67 (66–68) |
| React mixed · Composed | 1467 (1227–2919) | 1292 (1188–2964) | 24 (18–26) | 30 (23–32) | 68 (66–68) |
| React · Webpack · Native webpack | 614 (329–972) | 712 (556–1408) | 18 (16–23) | 23 (20–29) | 66 (66–67) |
| React · Webpack · Classic | 1505 (1031–1929) | 1246 (932–2020) | 23 (17–32) | 28 (22–38) | 67 (67–68) |
| React · Webpack · Composed | 1631 (1238–2478) | 1654 (1236–2720) | 25 (18–31) | 31 (23–36) | 67 (66–68) |
| SSR · Vite · Native vite | 601 (359–989) | 820 (560–1304) | 6 (5–7) | 11 (9–12) | 67 (66–68) |
| SSR · Vite · Classic | 1229 (662–1482) | 640 (540–1168) | 17 (15–19) | 21 (18–23) | 68 (67–68) |
| SSR · Vite · Composed | 1020 (878–1387) | 1104 (476–1532) | 14 (11–15) | 18 (14–20) | 68 (67–69) |
| TanStack Router · Rsbuild · Native rsbuild | 714 (349–1036) | 580 (524–660) | 22 (18–26) | 28 (25–33) | 68 (66–68) |
| TanStack Router · Rsbuild · Classic | 1046 (986–1591) | 874 (704–2680) | 34 (28–41) | 40 (34–47) | 68 (67–68) |
| TanStack Router · Rsbuild · Composed | 1339 (771–2091) | 1222 (868–2052) | 27 (18–32) | 33 (23–38) | 67 (66–69) |

## Versioned preview links

The SSR links run on Cloudflare Workers. Versions below identify the Zephyr client. The [preview index](previews.json) also records Worker versions and the [server pins](ssr-deployment.json) identify the stable product.

| Storefront | Launch | Version | Composition hash |
|---|---|---|---|
| Angular · Rspack | [Native rspack](https://zackary-chapple-46872-baseline-angular-rspack-ben-e27a85d19-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46872 | — |
| Angular · Rspack | [Classic](https://zackary-chapple-46942-angular-rspack-store-host-b-9c9b95fb1-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46942 | — |
| Angular · Rspack | [Composed](https://05e9b855-zbench-ad0f310-edge.zephyrwmf.workers.dev) | 1.0.0-benchmark-ad0f310.46977 | 2c1ffdaa46ea919c |
| Angular · Vite | [Native vite](https://zackary-chapple-46873-baseline-angular-vite-bench-5d61df334-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46873 | — |
| Angular · Vite | [Classic](https://zackary-chapple-46949-angular-vite-store-host-ben-1ffecd8cb-ze.zephyrcloud.app) | 0.0.0-benchmark-ad0f310.46949 | — |
| Angular · Vite | [Composed](https://4a17779b-zbench-ad0f310-edge.zephyrwmf.workers.dev) | 1.0.0-benchmark-ad0f310.46972 | 9b731ae2ebd21e88 |
| React · Rsbuild | [Native rsbuild](https://zackary-chapple-46871-baseline-react-rsbuild-benc-6de9be11c-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46871 | — |
| React · Rsbuild | [Classic](https://zackary-chapple-46908-nl-rsbuild-host-benchmark-a-f0a59447a-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46908 | — |
| React · Rsbuild | [Composed](https://5e60ce61-zbench-ad0f310-edge.zephyrwmf.workers.dev) | 1.0.0-benchmark-ad0f310.46973 | 5040e34c52b87d6f |
| React mixed | [Native vite](https://zackary-chapple-46876-baseline-react-vite-rspack--9eb0a85d1-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46876 | — |
| React mixed | [Native rspack](https://zackary-chapple-46878-baseline-react-vite-rspack--4a24bef99-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46878 | — |
| React mixed | [Native webpack](https://zackary-chapple-46880-baseline-react-vite-rspack--729664726-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46880 | — |
| React mixed | [Classic](https://zackary-chapple-46920-vite-host-benchmark-ad0f310-08cf785b4-ze.zephyrcloud.app) | 0.0.0-benchmark-ad0f310.46920 | — |
| React mixed | [Composed](https://0952c213-zbench-ad0f310-edge.zephyrwmf.workers.dev) | 1.0.0-benchmark-ad0f310.46974 | 938c648e291f725d |
| React · Webpack | [Native webpack](https://zackary-chapple-46874-baseline-react-webpack-benc-3cfbca82c-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46874 | — |
| React · Webpack | [Classic](https://zackary-chapple-46896-webpack-store-host-benchmar-43ecd7a76-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46896 | — |
| React · Webpack | [Composed](https://c942d451-zbench-ad0f310-edge.zephyrwmf.workers.dev) | 1.0.0-benchmark-ad0f310.46975 | 7f682cdf2b8c224c |
| SSR · Vite | [Native vite](https://f19ac201-zbench-ad0f310-edge.zephyrwmf.workers.dev) | 1.0.0-benchmark-ad0f310.46915 | — |
| SSR · Vite | [Classic](https://ee69253b-zbench-ad0f310-edge.zephyrwmf.workers.dev) | 1.0.0-benchmark-ad0f310.46925 | — |
| SSR · Vite | [Composed](https://35c31e5d-zbench-ad0f310-edge.zephyrwmf.workers.dev) | 1.0.0-benchmark-ad0f310.46978 | 6856d1e5ea2b5f73 |
| TanStack Router · Rsbuild | [Native rsbuild](https://zackary-chapple-46875-baseline-tanstack-router-rs-06724c940-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46875 | — |
| TanStack Router · Rsbuild | [Classic](https://zackary-chapple-46905-tanstack-store-rsbuild-host-124ceefe4-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46905 | — |
| TanStack Router · Rsbuild | [Composed](https://5d43fc59-zbench-ad0f310-edge.zephyrwmf.workers.dev) | 1.0.0-benchmark-ad0f310.46979 | 652c7c5a90e2d06b |

## Repeat the live run

Install dependencies from the [benchmark guide](../../../README.md). Use the runner that accompanies this report. Set `MEASURED_CHECKOUT` to a separate checkout of the storefront commit above. Start at the repository root.

```sh
bench="$PWD/module-federation/benchmark"
cd "$MEASURED_CHECKOUT"
node "$bench/run.mjs" --pins "$bench/results/$(git rev-parse HEAD)/6377520c7/previews.json"
```

The runner checks the commit, response headers and deployment manifests. The recorded URLs must still serve the same builds. Add `--public` for the two controls. Only the creation of new compositions needs the private adapter.
