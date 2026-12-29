# How close is composed JavaScript to a native monolith?

**All 23 variants passed the live HTTPS browser comparison.** The merge gate still requires the reviewed commit to pass CI. Each storefront matched its native reference in normalized markup and full-page screenshots at both checkpoints.

## What changed

The composer replaced 25 copies of the same esbuild helpers with one implementation in each of five builds. Each factory still creates its own bindings and module state. Forwarding modules now register in a shared file that the request already imports. The original request still controls evaluation and CSS loading.

We reused the same host, remote, native and classic versions as the [previous run](../README.md). Only the composed builds and their Worker versions changed. The [file comparison](emitted.json) shows 65 JavaScript files across the seven builds, down from 99. The mixed React build had no eligible forwarding files.

## Before and after

All pairs show the previous result followed by the optimized result. We compressed each decoded JS response separately at Brotli quality 4. The values are bytes. The request counts and percentage gaps include checkout. Mixed React uses the Vite monolith as its reference.

| Storefront | Initial JS | Through checkout | Bytes saved | JS requests | Gap to native |
|---|---:|---:|---:|---:|---:|
| Angular · Rspack | 380,939 → 378,111 | 380,939 → 378,111 | 2,828 | 15 → 9 | +464.7% → +460.5% |
| Angular · Vite | 338,148 → 337,109 | 338,148 → 337,109 | 1,039 | 15 → 9 | +413.4% → +411.8% |
| React · Rsbuild | 88,303 → 86,482 | 88,497 → 86,482 | 2,015 | 12 → 7 | +7.4% → +5.0% |
| React mixed | 86,662 → 86,052 | 87,281 → 86,671 | 610 | 13 → 13 | +11.9% → +11.1% |
| React · Webpack | 88,073 → 86,130 | 88,267 → 86,130 | 2,137 | 13 → 6 | +11.3% → +8.6% |
| React SSR | 88,152 → 86,441 | 88,152 → 86,441 | 1,711 | 15 → 10 | +18.4% → +16.1% |
| TanStack Router | 149,808 → 148,260 | 150,002 → 148,260 | 1,742 | 15 → 10 | +34.2% → +32.7% |

The combined change removed 34 JavaScript requests across one checkout journey per storefront. All 16 native and classic controls delivered the same median JavaScript bytes as before at both checkpoints. Of 46 screenshots, 46 also matched the previous run byte for byte. Each optimized storefront matched its native reference in this run.

The helper change targets the exact emitted esbuild helper sequence, including its local bindings. It leaves unfamiliar code unchanged. The composer moves the forwarding registration into an existing shared dependency. It preserves each module's namespace, live exports and CSS loading. The live benchmark measured both changes together.

### Which change saved the bytes?

We recomposed each pinned input four ways in memory. All cases use the same v2.5 cache key. The table shows cumulative Brotli JavaScript bytes through checkout. These are calculations from the emitted files. Only the combined optimization ran on the new live previews.

| Storefront | Neither | Helpers only | Folding only | Both |
|---|---:|---:|---:|---:|
| Angular · Rspack | 380,939 | 380,939 | 378,111 | 378,111 |
| Angular · Vite | 338,146 | 338,146 | 337,109 | 337,109 |
| React · Rsbuild | 88,496 | 87,476 | 87,537 | 86,482 |
| React mixed | 87,281 | 86,671 | 87,281 | 86,671 |
| React · Webpack | 88,267 | 87,435 | 87,062 | 86,130 |
| React SSR | 88,150 | 87,253 | 87,212 | 86,441 |
| TanStack Router | 150,002 | 149,127 | 149,242 | 148,260 |

Across one checkout per site, sharing helpers first saved 4,234 bytes. Folding forwarding chunks then saved 7,843 more. The change to the cache key saved another 5 bytes across the boot files. Compression and changes to file names make the savings order-dependent.

We matched the combined files against the preview hashes. We matched the original JavaScript files, except the boot files, against the previous deployment. React Rsbuild omitted one design file during checkout. We identified that file by matching the raw and compressed byte counts. See the [per-file calculations](isolation.json).

### Where is the remaining gap?

Each cell shows the previous gap and the current gap in Brotli bytes through checkout. We subtracted the primary monolith from each composed build. Entry includes the host, its bootstrap and vendor files. The router column isolates the shared router file. Features include the remaining loaded files.

| Storefront | Entry | Features | Router | Total |
|---|---:|---:|---:|---:|
| Angular · Rspack | +277,955 → +276,246 | +35,527 → +34,408 | — | +313,482 → +310,654 |
| Angular · Vite | +243,239 → +243,295 | +29,045 → +27,950 | — | +272,284 → +271,245 |
| React · Rsbuild | +3,276 → +3,200 | +2,819 → +880 | — | +6,095 → +4,080 |
| React mixed | +5,849 → +6,116 | +3,418 → +2,541 | — | +9,267 → +8,657 |
| React · Webpack | +6,000 → +6,130 | +2,991 → +724 | — | +8,991 → +6,854 |
| React SSR | +5,009 → +5,244 | +8,680 → +6,734 | — | +13,689 → +11,978 |
| TanStack Router | +8,946 → +9,101 | +2,932 → +1,035 | +26,365 | +38,243 → +36,501 |

The entry now accounts for most of the gap in the three client-rendered React stores. The shared helpers add code to the boot file. In mixed React, the entry grew by 267 bytes while features shrank by 877. The net saving was 610 bytes. The router file stayed the same size. See the [group totals](remaining.json).

React Rsbuild, Webpack and TanStack previously loaded a 194-byte product forwarding file after the initial checkpoint. The product code was already in a shared chunk. The new builds register the export in that chunk and still evaluate the module on demand.

### Browser timings before and after

Each pair shows median milliseconds. The detailed timing table below includes the range for this run. LCP means largest contentful paint.

| Storefront | Ready | LCP | Script through checkout | Order confirmation |
|---|---:|---:|---:|---:|
| Angular · Rspack | 1253 → 1110 | 1376 → 1342 | 50 → 41 | 84 → 85 |
| Angular · Vite | 1700 → 1710 | 1534 → 1490 | 48 → 48 | 85 → 85 |
| React · Rsbuild | 1474 → 1500 | 1210 → 1290 | 29 → 26 | 67 → 67 |
| React mixed | 1622 → 1343 | 1558 → 1196 | 29 → 31 | 67 → 67 |
| React · Webpack | 1069 → 1034 | 1136 → 1208 | 26 → 35 | 67 → 68 |
| React SSR | 827 → 916 | 772 → 882 | 16 → 18 | 68 → 67 |
| TanStack Router | 1571 → 1347 | 1552 → 1308 | 34 → 34 | 67 → 68 |

The previous run had 20 Worker cache hits across 46 composed visits. This one had 20. The runs used the same machine and browser at different times. Network conditions and cache state can change. Treat the timing differences as observations.

## JavaScript in Brotli KiB

Read each pair as initial load / cumulative through checkout. The gap equals composed minus native. Savings compare composition with classic federation.

| Storefront | Native | Classic | Composed | Gap to native | Saved vs. classic |
|---|---:|---:|---:|---:|---:|
| Angular · Rspack | 65.9 / 65.9 | 381.4 / 381.4 | 369.2 / 369.2 | +303.4 KiB (+460.5%) / +303.4 KiB (+460.5%) | 3.2% / 3.2% |
| Angular · Vite | 64.3 / 64.3 | 406.5 / 406.5 | 329.2 / 329.2 | +264.9 KiB (+411.8%) / +264.9 KiB (+411.8%) | 19.0% / 19.0% |
| React · Rsbuild | 80.0 / 80.5 | 291.1 / 291.9 | 84.5 / 84.5 | +4.5 KiB (+5.6%) / +4.0 KiB (+5.0%) | 71.0% / 71.1% |
| React mixed · Vite | 75.7 / 76.2 | 294.3 / 296.3 | 84.0 / 84.6 | +8.3 KiB (+11.0%) / +8.5 KiB (+11.1%) | 71.4% / 71.4% |
| React mixed · Rspack | 75.8 / 76.3 | 294.3 / 296.3 | 84.0 / 84.6 | +8.2 KiB (+10.8%) / +8.3 KiB (+10.9%) | 71.4% / 71.4% |
| React mixed · Webpack | 81.9 / 82.5 | 294.3 / 296.3 | 84.0 / 84.6 | +2.1 KiB (+2.6%) / +2.2 KiB (+2.6%) | 71.4% / 71.4% |
| React · Webpack | 76.9 / 77.4 | 249.5 / 250.2 | 84.1 / 84.1 | +7.2 KiB (+9.4%) / +6.7 KiB (+8.6%) | 66.3% / 66.4% |
| SSR · Vite | 72.7 / 72.7 | 274.0 / 274.0 | 84.4 / 84.4 | +11.7 KiB (+16.1%) / +11.7 KiB (+16.1%) | 69.2% / 69.2% |
| TanStack Router · Rsbuild | 108.6 / 109.1 | 325.6 / 326.4 | 144.8 / 144.8 | +36.2 KiB (+33.3%) / +35.6 KiB (+32.7%) | 55.5% / 55.6% |

The mixed example uses Vite as its primary reference. The Rspack and Webpack rows reuse the same classic and composed measurements. Angular composition needed the runtime compiler for partially compiled libraries. Its cost is included. This test does not isolate the cost of tree shaking from differences between compilers.

## Evidence and limitations

- [Two earlier parity checks](attempts.json) stopped before timing began. The composed TanStack product heading missed its five-second deadline once. The cause remains unknown. [Three optimized checks and one previous check](direct.log) then passed in isolation.
- The second attempt read a classic Webpack image before its transfer finished. The collector now waits up to 15 seconds for pending responses. Missing bytes and failed responses still fail the check. A delayed response test passed in Chromium. We repeated the full matrix.

- We kept Node v26.4.0 to match the earlier run. With TAP requires Node 26.15.1 or later. The runner used Chromium 161.0.8219.4 at 1440 × 960. Chromium ran against live HTTPS previews. The run ended at 2026-12-28T23:16:07.418Z. It used showcase commit `ad0f310ad5a4f1770d09acac6088dceb93ee3fea` and With TAP revision `726c48f14babbd7eef711ae7629c0c29f87e1101`.
- One local runner opened 158 fresh browser contexts for valid samples. Each mode occupied every order position twice. The mixed example has ten samples per mode. Each other example has six. CDN caches could be warm.
- See [the sample log](samples.log). JavaScript sizes at each checkpoint were constant across repetitions.
- Zephyr served all 23 static clients and 36 pinned remote versions. The With TAP Worker composed the deployed host and remote graphs. We verified 75 bundle files against fresh Worker output and checked 284 deployed files by SHA-256. Zephyr added an import map to each composed HTML file.
- Each composed visit checked the live Worker header and exact manifest hash. Of 46 timed composed visits, 20 were cache hits and 26 composed in the Worker. Browser caches started empty. The Worker and CDN caches could be warm.
- The Worker composes HTML from the pinned Zephyr graphs and serves client bundles from their verified Zephyr snapshots. Some asset requests redirect from the Worker to Zephyr. Counts use Chromium response events and do not count every redirect hop.
- Cloudflare Workers rendered each SSR page per request with React and the stable product source from the same release. The server bundled those components ahead of time. It did not load Node federation containers at request time. The browsers used the pinned native, classic or composed clients. These numbers exclude Fastify and server-side remote loading costs.
- The browser run used a local runner against live deployments. Readiness includes Playwright assertion polling. Treat timings as observations for this runner. They cannot prove a universal speedup. The [observed headers](observed.json) and [fresh bundle checks](rechecked-live.log) record the deployment evidence.
- The Angular inspector stores deployment URLs in a hidden dialog. The comparison normalized these URLs and kept its module names and exposes. The TanStack inspector fetched the exact classic host manifest after checkout. It loaded no federation entry in the composed shopping journey.
- [Parity evidence](parity.json) includes inspector overhead and four direct routes. [Preview versions](previews.json), [file verification](verified.json), [raw measurements](results.json), [CSV](observations.csv) and [before and after data](delta.json) are available.

## Requests and transfer

Counts include all types of requests. Transfer includes encoded responses. CSS uses Brotli quality 4. The two checkpoints use the same session.

| Build | Requests | JS requests | Transfer KiB | CSS KiB |
|---|---:|---:|---:|---:|
| Angular · Rspack · Native rspack | 28 / 37 | 11 / 11 | 1792.4 / 1795.9 | 4.5 / 4.5 |
| Angular · Rspack · Classic | 49 / 58 | 26 / 26 | 2126.1 / 2130.0 | 4.5 / 4.5 |
| Angular · Rspack · Composed | 25 / 32 | 9 / 9 | 2098.7 / 2101.8 | 4.4 / 4.4 |
| Angular · Vite · Native vite | 27 / 36 | 11 / 11 | 1788.3 / 1791.8 | 4.3 / 4.3 |
| Angular · Vite · Classic | 75.5 / 86 | 52 / 52 | 2160.1 / 2164.2 | 4.3 / 4.3 |
| Angular · Vite · Composed | 25 / 34 | 9 / 9 | 2058.3 / 2061.6 | 4.4 / 4.4 |
| React · Rsbuild · Native rsbuild | 25 / 37 | 9 / 10 | 1802.7 / 1808.1 | 4.3 / 4.3 |
| React · Rsbuild · Classic | 44 / 58.5 | 17 / 18 | 2030.5 / 2035.7 | 4.3 / 4.3 |
| React · Rsbuild · Composed | 24.5 / 37 | 7 / 7 | 1807.9 / 1812.0 | 4.3 / 4.3 |
| React mixed · Native vite | 28 / 41.5 | 9 / 10 | 1800.0 / 1805.0 | 4.3 / 4.3 |
| React mixed · Native rspack | 26 / 38 | 9 / 10 | 1801.0 / 1805.9 | 4.4 / 4.4 |
| React mixed · Native webpack | 25 / 37 | 9 / 10 | 1801.8 / 1807.2 | 0.0 / 0.0 |
| React mixed · Classic | 62 / 77 | 41 / 43 | 2038.0 / 2045.2 | 4.3 / 4.3 |
| React mixed · Composed | 29 / 41 | 12 / 13 | 1810.4 / 1815.8 | 4.3 / 4.3 |
| React · Webpack · Native webpack | 27 / 39 | 9 / 10 | 1802.7 / 1808.0 | 4.5 / 4.5 |
| React · Webpack · Classic | 42.5 / 56 | 16 / 17 | 1989.1 / 1994.7 | 4.5 / 4.5 |
| React · Webpack · Composed | 23.5 / 35 | 6 / 6 | 1807.0 / 1811.5 | 4.5 / 4.5 |
| SSR · Vite · Native vite | 18 / 25 | 1 / 1 | 1797.1 / 1800.3 | 4.5 / 4.5 |
| SSR · Vite · Classic | 38 / 45 | 16 / 16 | 2012.7 / 2015.8 | 4.5 / 4.5 |
| SSR · Vite · Composed | 27 / 41 | 10 / 10 | 1814.5 / 1817.7 | 4.6 / 4.6 |
| TanStack Router · Rsbuild · Native rsbuild | 28 / 75 | 11 / 12 | 1833.6 / 1848.1 | 4.7 / 4.7 |
| TanStack Router · Rsbuild · Classic | 53 / 90 | 20 / 21 | 2068.6 / 2080.0 | 4.7 / 4.7 |
| TanStack Router · Rsbuild · Composed | 27 / 39 | 10 / 10 | 1869.8 / 1875.4 | 4.7 / 4.7 |

## Browser timings

Composed pages took longer to become ready than the primary monolith in all seven examples. They took longer than classic federation in four of seven. The median largest contentful paint came later than the primary monolith in all seven. We did not isolate the effects of Worker composition, network latency or redirects.

Milliseconds show median (minimum–maximum). Ready time ends when the storefront checks pass. Checkout time starts with the checkout click and ends at order confirmation. Script time is cumulative. LCP means largest contentful paint. Browser automation adds overhead.

| Build | Ready | Initial LCP | Initial script | Script through checkout | Checkout action |
|---|---:|---:|---:|---:|---:|
| Angular · Rspack · Native rspack | 415 (350–485) | 540 (472–640) | 12 (10–14) | 21 (18–23) | 85 (84–86) |
| Angular · Rspack · Classic | 1044 (999–1159) | 834 (640–1032) | 24 (19–27) | 32 (26–34) | 84 (84–87) |
| Angular · Rspack · Composed | 1110 (714–1301) | 1342 (880–1988) | 33 (27–40) | 41 (35–47) | 85 (80–87) |
| Angular · Vite · Native vite | 504 (424–637) | 580 (512–792) | 10 (8–13) | 17 (15–21) | 85 (84–86) |
| Angular · Vite · Classic | 1560 (1487–2887) | 1292 (1200–2724) | 27 (23–33) | 34 (30–39) | 85 (83–86) |
| Angular · Vite · Composed | 1710 (1322–1886) | 1490 (1364–1908) | 41 (38–43) | 48 (46–50) | 85 (85–86) |
| React · Rsbuild · Native rsbuild | 442 (348–721) | 524 (432–588) | 23 (15–24) | 28 (21–30) | 67 (66–68) |
| React · Rsbuild · Classic | 1045 (990–1651) | 888 (616–1184) | 33 (30–37) | 38 (35–43) | 68 (66–68) |
| React · Rsbuild · Composed | 1500 (907–1745) | 1290 (1132–1516) | 22 (18–25) | 26 (24–32) | 67 (66–68) |
| React mixed · Native vite | 888 (316–1280) | 528 (436–956) | 15 (13–18) | 21 (19–24) | 67 (66–68) |
| React mixed · Native rspack | 505 (325–2795) | 544 (404–7164) | 21 (17–26) | 27 (23–32) | 67 (66–69) |
| React mixed · Native webpack | 542 (318–1204) | 542 (404–896) | 20 (15–23) | 26 (21–30) | 67 (66–68) |
| React mixed · Classic | 1571 (1231–2599) | 1222 (944–2360) | 31 (23–33) | 36 (29–40) | 67 (67–68) |
| React mixed · Composed | 1343 (1203–1639) | 1196 (1056–1580) | 25 (20–26) | 31 (26–33) | 67 (66–68) |
| React · Webpack · Native webpack | 422 (364–2586) | 594 (488–2712) | 25 (18–26) | 31 (24–32) | 68 (67–68) |
| React · Webpack · Classic | 1157 (1038–1273) | 1062 (884–1480) | 28 (23–32) | 34 (29–38) | 67 (67–69) |
| React · Webpack · Composed | 1034 (627–1470) | 1208 (828–1496) | 28 (22–29) | 35 (29–35) | 68 (67–70) |
| SSR · Vite · Native vite | 630 (423–928) | 796 (640–1080) | 7 (5–8) | 11 (10–13) | 68 (67–68) |
| SSR · Vite · Classic | 1168 (790–1493) | 774 (728–884) | 17 (16–22) | 21 (20–27) | 68 (66–69) |
| SSR · Vite · Composed | 916 (620–1387) | 882 (620–1236) | 14 (12–19) | 18 (17–24) | 67 (67–68) |
| TanStack Router · Rsbuild · Native rsbuild | 666 (445–765) | 798 (584–932) | 31 (28–33) | 38 (35–40) | 68 (67–68) |
| TanStack Router · Rsbuild · Classic | 1108 (1022–1669) | 1024 (724–1368) | 38 (37–43) | 44 (43–49) | 68 (67–68) |
| TanStack Router · Rsbuild · Composed | 1347 (1181–1878) | 1308 (956–1692) | 27 (25–31) | 34 (32–37) | 68 (67–68) |

## Versioned preview links

The SSR links run on Cloudflare Workers. Versions below identify the Zephyr client. The [preview index](previews.json) also records Worker versions and the [server pins](ssr-deployment.json) identify the stable product.

| Storefront | Launch | Version | Composition hash |
|---|---|---|---|
| Angular · Rspack | [Native rspack](https://zackary-chapple-46872-baseline-angular-rspack-ben-e27a85d19-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46872 | — |
| Angular · Rspack | [Classic](https://zackary-chapple-46942-angular-rspack-store-host-b-9c9b95fb1-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46942 | — |
| Angular · Rspack | [Composed](https://b1f17e2a-zbench-ad0f310-edge.zephyrwmf.workers.dev) | 1.0.0-benchmark-ad0f310.46964 | d0bdef0856bd5520 |
| Angular · Vite | [Native vite](https://zackary-chapple-46873-baseline-angular-vite-bench-5d61df334-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46873 | — |
| Angular · Vite | [Classic](https://zackary-chapple-46949-angular-vite-store-host-ben-1ffecd8cb-ze.zephyrcloud.app) | 0.0.0-benchmark-ad0f310.46949 | — |
| Angular · Vite | [Composed](https://cceab2a8-zbench-ad0f310-edge.zephyrwmf.workers.dev) | 1.0.0-benchmark-ad0f310.46965 | 358cbd3d0575e8a4 |
| React · Rsbuild | [Native rsbuild](https://zackary-chapple-46871-baseline-react-rsbuild-benc-6de9be11c-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46871 | — |
| React · Rsbuild | [Classic](https://zackary-chapple-46908-nl-rsbuild-host-benchmark-a-f0a59447a-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46908 | — |
| React · Rsbuild | [Composed](https://39d35132-zbench-ad0f310-edge.zephyrwmf.workers.dev) | 1.0.0-benchmark-ad0f310.46966 | 135945e00833aa9b |
| React mixed | [Native vite](https://zackary-chapple-46876-baseline-react-vite-rspack--9eb0a85d1-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46876 | — |
| React mixed | [Native rspack](https://zackary-chapple-46878-baseline-react-vite-rspack--4a24bef99-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46878 | — |
| React mixed | [Native webpack](https://zackary-chapple-46880-baseline-react-vite-rspack--729664726-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46880 | — |
| React mixed | [Classic](https://zackary-chapple-46920-vite-host-benchmark-ad0f310-08cf785b4-ze.zephyrcloud.app) | 0.0.0-benchmark-ad0f310.46920 | — |
| React mixed | [Composed](https://49abc00a-zbench-ad0f310-edge.zephyrwmf.workers.dev) | 1.0.0-benchmark-ad0f310.46967 | 8229e468b9eb38d4 |
| React · Webpack | [Native webpack](https://zackary-chapple-46874-baseline-react-webpack-benc-3cfbca82c-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46874 | — |
| React · Webpack | [Classic](https://zackary-chapple-46896-webpack-store-host-benchmar-43ecd7a76-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46896 | — |
| React · Webpack | [Composed](https://b7bf5385-zbench-ad0f310-edge.zephyrwmf.workers.dev) | 1.0.0-benchmark-ad0f310.46968 | 45c0957dde92418e |
| SSR · Vite | [Native vite](https://f19ac201-zbench-ad0f310-edge.zephyrwmf.workers.dev) | 1.0.0-benchmark-ad0f310.46915 | — |
| SSR · Vite | [Classic](https://ee69253b-zbench-ad0f310-edge.zephyrwmf.workers.dev) | 1.0.0-benchmark-ad0f310.46925 | — |
| SSR · Vite | [Composed](https://30e7fa77-zbench-ad0f310-edge.zephyrwmf.workers.dev) | 1.0.0-benchmark-ad0f310.46969 | 2c2cd2653020d018 |
| TanStack Router · Rsbuild | [Native rsbuild](https://zackary-chapple-46875-baseline-tanstack-router-rs-06724c940-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46875 | — |
| TanStack Router · Rsbuild | [Classic](https://zackary-chapple-46905-tanstack-store-rsbuild-host-124ceefe4-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46905 | — |
| TanStack Router · Rsbuild | [Composed](https://6968e34f-zbench-ad0f310-edge.zephyrwmf.workers.dev) | 1.0.0-benchmark-ad0f310.46970 | 40df09d6622050ba |

[Compare this run with the original build](delta.html) or see the [next bootstrap optimization](../6377520c7/).

## Repeat the live run

For this historical run, use a separate copy of the runner. Set `adapterRevision` in its `adapters/with-tap.mjs` to `726c48f14babbd7eef711ae7629c0c29f87e1101`. Keep the current revision for the merge gate.

Install dependencies from the [benchmark guide](../../../README.md). Use the runner that accompanies this report. Set `MEASURED_CHECKOUT` to a separate checkout of the storefront commit above. Start at the repository root.

```sh
bench="$PWD/module-federation/benchmark"
cd "$MEASURED_CHECKOUT"
node "$bench/run.mjs" --pins "$bench/results/$(git rev-parse HEAD)/726c48f14/previews.json"
```

The runner checks the commit, response headers and deployment manifests. The recorded URLs must still serve the same builds. Add `--public` for the two controls. Only the creation of new compositions needs the private adapter.
