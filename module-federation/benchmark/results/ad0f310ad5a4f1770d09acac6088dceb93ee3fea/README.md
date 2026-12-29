# How close is composed JavaScript to a native monolith?

**All 23 variants passed the live HTTPS browser comparison.** We ran Chromium locally against live deployments. This run does not grant CI approval or change branch protection. Each storefront matched its native reference in normalized markup and full-page screenshots at both checkpoints.

## JavaScript in Brotli KiB

Read each pair as initial load / cumulative through checkout. The gap equals composed minus native. Savings compare composition with classic federation.

| Storefront | Native | Classic | Composed | Gap to native | Saved vs. classic |
|---|---:|---:|---:|---:|---:|
| Angular · Rspack | 65.9 / 65.9 | 381.4 / 381.4 | 372.0 / 372.0 | +306.1 KiB (+464.7%) / +306.1 KiB (+464.7%) | 2.5% / 2.5% |
| Angular · Vite | 64.3 / 64.3 | 406.5 / 406.5 | 330.2 / 330.2 | +265.9 KiB (+413.4%) / +265.9 KiB (+413.4%) | 18.8% / 18.8% |
| React · Rsbuild | 80.0 / 80.5 | 291.1 / 291.9 | 86.2 / 86.4 | +6.3 KiB (+7.8%) / +6.0 KiB (+7.4%) | 70.4% / 70.4% |
| React mixed · Vite | 75.7 / 76.2 | 294.3 / 296.3 | 84.6 / 85.2 | +8.9 KiB (+11.7%) / +9.0 KiB (+11.9%) | 71.2% / 71.2% |
| React mixed · Rspack | 75.8 / 76.3 | 294.3 / 296.3 | 84.6 / 85.2 | +8.8 KiB (+11.6%) / +8.9 KiB (+11.7%) | 71.2% / 71.2% |
| React mixed · Webpack | 81.9 / 82.5 | 294.3 / 296.3 | 84.6 / 85.2 | +2.7 KiB (+3.3%) / +2.8 KiB (+3.4%) | 71.2% / 71.2% |
| React · Webpack | 76.9 / 77.4 | 249.5 / 250.2 | 86.0 / 86.2 | +9.1 KiB (+11.8%) / +8.8 KiB (+11.3%) | 65.5% / 65.6% |
| SSR · Vite | 72.7 / 72.7 | 274.0 / 274.0 | 86.1 / 86.1 | +13.4 KiB (+18.4%) / +13.4 KiB (+18.4%) | 68.6% / 68.6% |
| TanStack Router · Rsbuild | 108.6 / 109.1 | 325.6 / 326.4 | 146.3 / 146.5 | +37.7 KiB (+34.7%) / +37.3 KiB (+34.2%) | 55.1% / 55.1% |

The mixed example uses Vite as its primary reference. The Rspack and Webpack rows reuse the same classic and composed measurements. Angular composition needed the runtime compiler for partially compiled libraries. Its cost is included. This test does not isolate the cost of tree shaking from differences between compilers.

## Evidence and limitations

- The runner used Node v26.4.0 and Chromium 161.0.8219.4 at 1440 × 960. The run ended at 2026-12-28T22:39:00.650Z. It used showcase commit `ad0f310ad5a4f1770d09acac6088dceb93ee3fea` and With TAP revision `f869c485223fd68f657782ca480f09f6f54c12a1`.
- One local runner opened 158 fresh browser contexts for valid samples. Each mode occupied every order position twice. The mixed example has ten samples per mode. Each other example has six. CDN caches could be warm.
- The first parity attempt hit an Angular image decode error. The successful pass waited for network idle before screenshot capture. One composed React Rsbuild visit timed out. Chromium found no product cards within 30 seconds. We kept both completed Angular groups. We excluded the [11 incomplete-group samples and timeout](interrupted.log) and repeated the entire React Rsbuild group. The runner used the same Chromium version, preview index and parity evidence. The timing summary includes only completed groups. It does not measure failure rates. See [the sample log](samples.log). JavaScript sizes at each checkpoint were constant across repetitions.
- Zephyr served all 23 static clients and 36 pinned remote versions. The With TAP Worker composed the deployed host and remote graphs. We verified 109 bundle files against fresh Worker output and checked 318 deployed files by SHA-256. Zephyr added an import map to each composed HTML file.
- Each composed visit checked the live Worker header and exact manifest hash. Of 46 timed composed visits, 20 were cache hits and 26 composed in the Worker. Browser caches started empty. The Worker and CDN caches could be warm.
- The Worker composes HTML from the pinned Zephyr graphs and serves client bundles from their verified Zephyr snapshots. Some asset requests redirect from the Worker to Zephyr. Counts use Chromium response events and do not count every redirect hop.
- Cloudflare Workers rendered each SSR page per request with React and the stable product source from the same release. The server bundled those components ahead of time. It did not load Node federation containers at request time. The browsers used the pinned native, classic or composed clients. These numbers exclude Fastify and server-side remote loading costs.
- The browser run used a local runner against live deployments. Readiness includes Playwright assertion polling. Treat timings as observations for this runner. They cannot prove a universal speedup. The [observed headers](observed.json) and [fresh bundle checks](rechecked-live.log) record the deployment evidence.
- The Angular inspector stores deployment URLs in a hidden dialog. The comparison normalized these URLs and kept its module names and exposes. The TanStack inspector fetched the exact classic host manifest after checkout. It loaded no federation entry in the composed shopping journey.
- [Parity evidence](parity.json) includes inspector overhead and four direct routes. [Preview versions](previews.json), [file verification](verified.json), [raw measurements](results.json) and [CSV](observations.csv) are available. The parity record includes the screenshot hashes.

## Requests and transfer

Counts include all types of requests. Transfer includes encoded responses. CSS uses Brotli quality 4. The two checkpoints use the same session.

| Build | Requests | JS requests | Transfer KiB | CSS KiB |
|---|---:|---:|---:|---:|
| Angular · Rspack · Native rspack | 28 / 37 | 11 / 11 | 1792.3 / 1795.8 | 4.5 / 4.5 |
| Angular · Rspack · Classic | 49 / 58 | 26 / 26 | 2126.2 / 2129.7 | 4.5 / 4.5 |
| Angular · Rspack · Composed | 31 / 38 | 15 / 15 | 2102.8 / 2105.9 | 4.4 / 4.4 |
| Angular · Vite · Native vite | 27 / 36 | 11 / 11 | 1788.4 / 1791.8 | 4.3 / 4.3 |
| Angular · Vite · Classic | 74.5 / 84 | 52 / 52 | 2160.0 / 2163.8 | 4.3 / 4.3 |
| Angular · Vite · Composed | 31 / 39 | 15 / 15 | 2061.9 / 2065.0 | 4.4 / 4.4 |
| React · Rsbuild · Native rsbuild | 32 / 48.5 | 9 / 10 | 1806.1 / 1811.2 | 4.3 / 4.3 |
| React · Rsbuild · Classic | 45 / 61 | 17 / 18 | 2030.7 / 2036.2 | 4.3 / 4.3 |
| React · Rsbuild · Composed | 27 / 39 | 11 / 12 | 1810.8 / 1815.6 | 4.3 / 4.3 |
| React mixed · Native vite | 25 / 37 | 9 / 10 | 1798.5 / 1803.8 | 4.3 / 4.3 |
| React mixed · Native rspack | 27 / 39.5 | 9 / 10 | 1801.3 / 1806.1 | 4.4 / 4.4 |
| React mixed · Native webpack | 31 / 49 | 9 / 10 | 1804.6 / 1809.9 | 0.0 / 0.0 |
| React mixed · Classic | 61.5 / 75 | 41 / 43 | 2038.0 / 2045.0 | 4.3 / 4.3 |
| React mixed · Composed | 29 / 40 | 12 / 13 | 1811.1 / 1815.6 | 4.3 / 4.3 |
| React · Webpack · Native webpack | 27 / 39 | 9 / 10 | 1802.6 / 1808.0 | 4.5 / 4.5 |
| React · Webpack · Classic | 41 / 54 | 16 / 17 | 1988.5 / 1994.1 | 4.5 / 4.5 |
| React · Webpack · Composed | 29 / 40 | 12 / 13 | 1811.7 / 1816.4 | 4.5 / 4.5 |
| SSR · Vite · Native vite | 18 / 24.5 | 1 / 1 | 1797.1 / 1800.0 | 4.5 / 4.5 |
| SSR · Vite · Classic | 38 / 44 | 16 / 16 | 2012.6 / 2015.4 | 4.5 / 4.5 |
| SSR · Vite · Composed | 32 / 41 | 15 / 15 | 1818.8 / 1819.8 | 4.6 / 4.6 |
| TanStack Router · Rsbuild · Native rsbuild | 30 / 81 | 11 / 12 | 1834.4 / 1849.5 | 4.7 / 4.7 |
| TanStack Router · Rsbuild · Classic | 52 / 90 | 20 / 21 | 2068.9 / 2079.5 | 4.7 / 4.7 |
| TanStack Router · Rsbuild · Composed | 31 / 46.5 | 14 / 15 | 1873.2 / 1879.7 | 4.7 / 4.7 |

## Browser timings

The median time to storefront readiness was longer for composed pages than for the primary monolith in all seven examples. It was longer than for classic federation in four. The median largest contentful paint came later than for the primary monolith in six. We did not isolate the effects of Worker composition, network latency or redirects.

Milliseconds show median (minimum–maximum). Ready time ends when the storefront checks pass. Checkout time starts with the checkout click and ends at order confirmation. Script time is cumulative. LCP means largest contentful paint. Browser automation adds overhead.

| Build | Ready | Initial LCP | Initial script | Script through checkout | Checkout action |
|---|---:|---:|---:|---:|---:|
| Angular · Rspack · Native rspack | 437 (362–581) | 658 (540–744) | 16 (14–16) | 24 (23–25) | 86 (85–86) |
| Angular · Rspack · Classic | 1073 (1003–1130) | 888 (664–1060) | 29 (23–32) | 36 (31–40) | 86 (85–88) |
| Angular · Rspack · Composed | 1253 (700–1615) | 1376 (900–1696) | 43 (33–46) | 50 (40–53) | 85 (84–85) |
| Angular · Vite · Native vite | 382 (319–572) | 494 (416–660) | 9 (8–10) | 17 (16–18) | 85 (84–86) |
| Angular · Vite · Classic | 1577 (1042–1722) | 1370 (1184–1820) | 31 (28–35) | 38 (35–42) | 86 (84–89) |
| Angular · Vite · Composed | 1700 (1316–2012) | 1534 (1316–1868) | 41 (32–43) | 48 (39–51) | 85 (84–87) |
| React · Rsbuild · Native rsbuild | 725 (534–1224) | 680 (496–812) | 22 (17–25) | 27 (23–31) | 68 (67–69) |
| React · Rsbuild · Classic | 1057 (1018–1114) | 778 (720–1056) | 35 (28–38) | 40 (33–44) | 67 (66–68) |
| React · Rsbuild · Composed | 1474 (780–1873) | 1210 (932–1656) | 24 (18–25) | 29 (23–31) | 67 (66–69) |
| React mixed · Native vite | 531 (370–1662) | 568 (464–1836) | 16 (10–18) | 22 (15–23) | 67 (67–68) |
| React mixed · Native rspack | 489 (373–1011) | 550 (468–740) | 23 (13–24) | 29 (18–30) | 67 (65–68) |
| React mixed · Native webpack | 803 (394–1153) | 562 (420–860) | 21 (16–26) | 27 (21–31) | 68 (65–68) |
| React mixed · Classic | 1797 (1436–2372) | 1112 (908–1744) | 29 (18–34) | 34 (22–39) | 68 (66–68) |
| React mixed · Composed | 1622 (1346–3949) | 1558 (1164–3496) | 24 (18–27) | 29 (24–33) | 67 (67–69) |
| React · Webpack · Native webpack | 469 (320–1139) | 564 (460–664) | 18 (14–20) | 23 (19–25) | 67 (67–69) |
| React · Webpack · Classic | 1101 (533–1332) | 804 (656–1160) | 18 (18–23) | 23 (22–28) | 68 (67–69) |
| React · Webpack · Composed | 1069 (638–1350) | 1136 (800–1508) | 21 (20–22) | 26 (24–27) | 67 (66–69) |
| SSR · Vite · Native vite | 706 (542–779) | 798 (640–892) | 6 (5–6) | 9 (8–11) | 68 (66–68) |
| SSR · Vite · Classic | 846 (643–1465) | 690 (572–808) | 15 (14–21) | 18 (17–25) | 67 (66–69) |
| SSR · Vite · Composed | 827 (635–1328) | 772 (384–1176) | 12 (11–19) | 16 (14–22) | 68 (67–68) |
| TanStack Router · Rsbuild · Native rsbuild | 788 (377–1047) | 538 (500–792) | 29 (27–30) | 35 (34–36) | 67 (66–68) |
| TanStack Router · Rsbuild · Classic | 1069 (1023–1771) | 946 (720–1468) | 38 (30–40) | 43 (35–46) | 67 (67–68) |
| TanStack Router · Rsbuild · Composed | 1571 (1221–1892) | 1552 (1020–1804) | 28 (25–33) | 34 (31–40) | 67 (67–69) |

## Versioned preview links

The SSR links run on Cloudflare Workers. Versions below identify the Zephyr client. The [preview index](previews.json) also records Worker versions and the [server pins](ssr-deployment.json) identify the stable product.

| Storefront | Launch | Version | Composition hash |
|---|---|---|---|
| Angular · Rspack | [Native rspack](https://zackary-chapple-46872-baseline-angular-rspack-ben-e27a85d19-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46872 | — |
| Angular · Rspack | [Classic](https://zackary-chapple-46942-angular-rspack-store-host-b-9c9b95fb1-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46942 | — |
| Angular · Rspack | [Composed](https://d9f9f875-zbench-ad0f310-edge.zephyrwmf.workers.dev) | 1.0.0-benchmark-ad0f310.46944 | 3c425559d57df1ab |
| Angular · Vite | [Native vite](https://zackary-chapple-46873-baseline-angular-vite-bench-5d61df334-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46873 | — |
| Angular · Vite | [Classic](https://zackary-chapple-46949-angular-vite-store-host-ben-1ffecd8cb-ze.zephyrcloud.app) | 0.0.0-benchmark-ad0f310.46949 | — |
| Angular · Vite | [Composed](https://9d147e36-zbench-ad0f310-edge.zephyrwmf.workers.dev) | 1.0.0-benchmark-ad0f310.46950 | 0b9838c2a248aed3 |
| React · Rsbuild | [Native rsbuild](https://zackary-chapple-46871-baseline-react-rsbuild-benc-6de9be11c-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46871 | — |
| React · Rsbuild | [Classic](https://zackary-chapple-46908-nl-rsbuild-host-benchmark-a-f0a59447a-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46908 | — |
| React · Rsbuild | [Composed](https://9a872a58-zbench-ad0f310-edge.zephyrwmf.workers.dev) | 1.0.0-benchmark-ad0f310.46937 | 8c150fb9545330af |
| React mixed | [Native vite](https://zackary-chapple-46876-baseline-react-vite-rspack--9eb0a85d1-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46876 | — |
| React mixed | [Native rspack](https://zackary-chapple-46878-baseline-react-vite-rspack--4a24bef99-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46878 | — |
| React mixed | [Native webpack](https://zackary-chapple-46880-baseline-react-vite-rspack--729664726-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46880 | — |
| React mixed | [Classic](https://zackary-chapple-46920-vite-host-benchmark-ad0f310-08cf785b4-ze.zephyrcloud.app) | 0.0.0-benchmark-ad0f310.46920 | — |
| React mixed | [Composed](https://8d1f4d4e-zbench-ad0f310-edge.zephyrwmf.workers.dev) | 1.0.0-benchmark-ad0f310.46938 | 0077bb86472b020f |
| React · Webpack | [Native webpack](https://zackary-chapple-46874-baseline-react-webpack-benc-3cfbca82c-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46874 | — |
| React · Webpack | [Classic](https://zackary-chapple-46896-webpack-store-host-benchmar-43ecd7a76-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46896 | — |
| React · Webpack | [Composed](https://198d2939-zbench-ad0f310-edge.zephyrwmf.workers.dev) | 1.0.0-benchmark-ad0f310.46939 | 723e1448419b194d |
| SSR · Vite | [Native vite](https://f19ac201-zbench-ad0f310-edge.zephyrwmf.workers.dev) | 1.0.0-benchmark-ad0f310.46915 | — |
| SSR · Vite | [Classic](https://ee69253b-zbench-ad0f310-edge.zephyrwmf.workers.dev) | 1.0.0-benchmark-ad0f310.46925 | — |
| SSR · Vite | [Composed](https://6e78f97d-zbench-ad0f310-edge.zephyrwmf.workers.dev) | 1.0.0-benchmark-ad0f310.46940 | 65a45935060739d6 |
| TanStack Router · Rsbuild | [Native rsbuild](https://zackary-chapple-46875-baseline-tanstack-router-rs-06724c940-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46875 | — |
| TanStack Router · Rsbuild | [Classic](https://zackary-chapple-46905-tanstack-store-rsbuild-host-124ceefe4-ze.zephyrcloud.app) | 1.0.0-benchmark-ad0f310.46905 | — |
| TanStack Router · Rsbuild | [Composed](https://b06f46dd-zbench-ad0f310-edge.zephyrwmf.workers.dev) | 1.0.0-benchmark-ad0f310.46951 | 6d342473dd2aa66b |

## Repeat the live run

This is the earlier comparison. See [the optimized composer](726c48f14/) for the new measurements. To reproduce this historical run, use a separate copy of the runner. Set `adapterRevision` in that copy of `adapters/with-tap.mjs` to `f869c485223fd68f657782ca480f09f6f54c12a1`. Keep the current revision for the merge gate.

Install the dependencies in the [benchmark guide](../../README.md). Use the [runner](../../run.mjs) from the checkout that contains this report. It includes the inspector and image checks we corrected during the benchmark. Set `MEASURED_CHECKOUT` to a separate checkout of the storefront commit listed above. Run the commands from the repository root.

```sh
bench="$PWD/module-federation/benchmark"
cd "$MEASURED_CHECKOUT"
node "$bench/run.mjs" --pins "$bench/results/$(git rev-parse HEAD)/previews.json"
```

The runner checks the commit, response headers and deployment manifests. The recorded URLs must still serve the same builds. Add `--public` for the two controls. Only the creation of new compositions needs the private adapter.

This record describes the measured revision only. It cannot approve a different commit.
