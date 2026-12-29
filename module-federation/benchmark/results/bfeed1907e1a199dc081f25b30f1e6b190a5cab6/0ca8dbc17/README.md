# Storefronts with matching host behavior

The seven native apps use bundler aliases for the same feature imports as their federated hosts. The controls keep the host UI, inspector and recovery paths. The three mixed React builds share one source tree. Vite is the primary control for that example.

Two comparisons answer different questions. The [live run](#verified-results) measures each team's production build against a release-linked build. The [paired comparison](#what-changed-when-we-matched-the-native-hosts) uses the same optimizer for both clients.

At checkout, the linked clients used 68.1% to 84.3% less Brotli JavaScript than classic federation. **All seven primary native builds became ready sooner than their linked counterparts.** Median readiness took 129–700 ms longer for the linked builds. They beat classic federation in five of seven stores. This run includes network and edge costs. It cannot isolate the cause of the delay.

## Verified results

23 variants passed parity. Chromium made 12 direct route visits and 158 timed visits. 0 of 18 comparisons exceeded or equaled the 0.5% overhead limit.

The gap is linked JavaScript minus native JavaScript. Negative values mean the linked release was smaller. All sizes are median Brotli bytes.

| Storefront | Native build | Native initial | Linked initial | Initial gap | Native checkout | Linked checkout | Checkout gap |
|---|---|---:|---:|---:|---:|---:|---:|
| angular-rspack | rspack | 67,457 | 65,165 | -2,292 (-3.398%) | 67,457 | 65,165 | -2,292 (-3.398%) |
| angular-vite | vite | 65,913 | 65,324 | -589 (-0.894%) | 65,913 | 65,324 | -589 (-0.894%) |
| react-rsbuild | rsbuild | 82,380 | 78,608 | -3,772 (-4.579%) | 82,889 | 78,652 | -4,237 (-5.112%) |
| react-vite-rspack-webpack | vite | 78,302 | 76,164 | -2,138 (-2.730%) | 78,764 | 76,629 | -2,135 (-2.711%) |
| react-vite-rspack-webpack | rspack | 78,131 | 76,164 | -1,967 (-2.518%) | 78,652 | 76,629 | -2,023 (-2.572%) |
| react-vite-rspack-webpack | webpack | 84,316 | 76,164 | -8,152 (-9.668%) | 84,850 | 76,629 | -8,221 (-9.689%) |
| react-webpack | webpack | 79,236 | 78,575 | -661 (-0.834%) | 79,763 | 78,615 | -1,148 (-1.439%) |
| ssr-runtime-remotes | vite | 78,983 | 79,038 | +55 (+0.070%) | 78,983 | 79,038 | +55 (+0.070%) |
| tanstack-router-rsbuild | rsbuild | 111,592 | 106,697 | -4,895 (-4.387%) | 112,110 | 106,737 | -5,373 (-4.793%) |

## Requests and timings

Pairs show initial and cumulative checkout values. Times show median / minimum / maximum in milliseconds. Inspector bytes are additional JavaScript after checkout.

| Storefront | Mode | JS bytes | JS requests | All requests | Ready | LCP | Checkout click to confirmation | Inspector bytes |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| angular-rspack | rspack | 67,457 / 67,457 | 11 / 11 | 28 / 37 | 441 / 298 / 1117 | 600 / 384 / 1184 | 84 / 83 / 86 | 0 |
| angular-rspack | classic | 390,469 / 390,469 | 26 / 26 | 49 / 58 | 1098 / 1014 / 2781 | 946 / 656 / 3292 | 84 / 83 / 89 | 0 |
| angular-rspack | composed | 65,165 / 65,165 | 10 / 10 | 26 / 34 | 570 / 448 / 1136 | 768 / 644 / 2052 | 84 / 83 / 86 | 0 |
| angular-vite | vite | 65,913 / 65,913 | 11 / 11 | 27 / 36 | 548 / 378 / 1315 | 696 / 440 / 1784 | 85 / 83 / 85 | 0 |
| angular-vite | classic | 416,234 / 416,234 | 52 / 52 | 76 / 86 | 1291 / 976 / 3895 | 1408 / 944 / 4188 | 84 / 84 / 86 | 0 |
| angular-vite | composed | 65,324 / 65,324 | 10 / 10 | 26 / 33 | 760 / 578 / 2035 | 1130 / 864 / 3632 | 84 / 84 / 85 | 0 |
| react-rsbuild | rsbuild | 82,380 / 82,889 | 10 / 11 | 26 / 38 | 742 / 469 / 1146 | 638 / 556 / 1512 | 67 / 67 / 68 | 149 |
| react-rsbuild | classic | 298,153 / 298,912 | 17 / 18 | 45 / 60 | 1104 / 1006 / 2736 | 1028 / 756 / 2856 | 68 / 67 / 68 | 36,353 |
| react-rsbuild | composed | 78,608 / 78,652 | 9 / 10 | 25 / 37 | 1442 / 790 / 2121 | 1640 / 896 / 2812 | 68 / 67 / 68 | 90 |
| react-vite-rspack-webpack | vite | 78,302 / 78,764 | 9 / 10 | 25 / 37 | 960 / 319 / 2178 | 1026 / 452 / 2572 | 67 / 66 / 69 | 0 |
| react-vite-rspack-webpack | rspack | 78,131 / 78,652 | 9 / 10 | 26 / 38 | 681 / 297 / 2012 | 844 / 456 / 3960 | 68 / 67 / 69 | 0 |
| react-vite-rspack-webpack | webpack | 84,316 / 84,850 | 9 / 10 | 25 / 37 | 1135 / 389 / 2231 | 1190 / 380 / 2616 | 68 / 66 / 69 | 0 |
| react-vite-rspack-webpack | classic | 301,320 / 303,358 | 41 / 43 | 60.5 / 74 | 1874 / 1252 / 4924 | 1332 / 932 / 4204 | 67 / 64 / 68 | 0 |
| react-vite-rspack-webpack | composed | 76,164 / 76,629 | 9 / 10 | 26 / 37.5 | 1306 / 569 / 1571 | 1392 / 736 / 2900 | 67 / 67 / 68 | 0 |
| react-webpack | webpack | 79,236 / 79,763 | 9 / 10 | 27 / 39 | 539 / 369 / 1211 | 548 / 460 / 1392 | 67 / 67 / 68 | 0 |
| react-webpack | classic | 255,424 / 256,202 | 16 / 17 | 47 / 64 | 1165 / 1041 / 2125 | 1002 / 696 / 2352 | 68 / 67 / 69 | 0 |
| react-webpack | composed | 78,575 / 78,615 | 9 / 10 | 25 / 37 | 1153 / 667 / 2434 | 1768 / 792 / 2892 | 67 / 66 / 67 | 0 |
| ssr-runtime-remotes | vite | 78,983 / 78,983 | 11 / 11 | 28 / 35 | 936 / 507 / 2116 | 1330 / 564 / 3608 | 68 / 66 / 69 | 0 |
| ssr-runtime-remotes | classic | 280,330 / 280,330 | 16 / 16 | 38 / 45 | 841 / 599 / 3958 | 800 / 532 / 3048 | 67 / 66 / 101 | 0 |
| ssr-runtime-remotes | composed | 79,038 / 79,038 | 7 / 7 | 24 / 31 | 1278 / 639 / 2166 | 984 / 612 / 2392 | 67 / 65 / 68 | 0 |
| tanstack-router-rsbuild | rsbuild | 111,592 / 112,110 | 11 / 12 | 28 / 68 | 635 / 361 / 1354 | 594 / 476 / 1920 | 67 / 66 / 68 | 380 |
| tanstack-router-rsbuild | classic | 333,624 / 334,379 | 20 / 21 | 48 / 87 | 1244 / 980 / 3309 | 998 / 660 / 3160 | 68 / 67 / 69 | 0 |
| tanstack-router-rsbuild | composed | 106,697 / 106,737 | 9 / 10 | 25 / 49 | 837 / 517 / 1170 | 916 / 616 / 1592 | 67 / 66 / 68 | 0 |

## Reproduce the run

Use showcase `bfeed1907e1a199dc081f25b30f1e6b190a5cab6` and With TAP `0ca8dbc177db0f29f5986a0d461cb6bdef3a7ba9`. The runner used Node v26.4.0 and Chromium 161.0.8219.4. The run ended at 2026-12-29T04:08:20.375Z. Follow the [release procedure](../../../release/) to prepare new previews. To verify this recording, run the following command from the showcase root.

```sh
node module-federation/benchmark/release/review.mjs module-federation/benchmark/results/bfeed1907e1a199dc081f25b30f1e6b190a5cab6/0ca8dbc17
```

The [preview index](previews.json) identifies all nine native builds, seven classic hosts, 36 remote builds and seven linked releases. The [parity evidence](parity.json) includes the screenshots’ hashes and direct route metrics. The [raw samples](results.json) include actual transfer sizes, CSS, script execution time and the observed delivery mode.

Chromium started each visit with an empty cache. Each variant occupied every order position twice. The runner compared markup and pixels outside timed visits. The inspector step includes the design switch after checkout in an untimed visit. The extra JavaScript can include a deferred design provider. The linked response hashes matched the verified manifests. The full run covered 158 timed visits. The 0.5% calculation uses unrounded byte counts.

Zephyr served the static files. The Cloudflare Worker version URLs served the linked HTML and all three SSR pages. The Workers rendered the stable product with bundled server components. These timings exclude Fastify and server-side remote loading. The inspector content and deployment links can differ. The runner checks SSR hydration separately and excludes the release panel and link from the pixel comparison.

## Recovery checks

Chromium blocked the native TanStack Router account chunk on its first request. The account panel recovered after one click on Retry. All nine native inspectors displayed configuration data.

A separate local check blocked each feature chunk during SSR startup. All ten native and five linked failures triggered client fallback. The check used the saved linked release from the replay. It verified that the cart total remained visible when checkout loaded and the product grid remained present when catalog and product loaded.

## What changed when we matched the native hosts?

The previous native apps omitted some code that shoppers could run in the federated apps. The new versions share the host UI, loading states, error handling and inspector. Local adapters supply the feature modules and inspector data. The SSR control renders the stable product and hydrates it in the browser.

The [interactive chart](gap.html) shows both checkpoints. The table uses cumulative Brotli JavaScript bytes through checkout. The replay keeps the original linked releases fixed. The last column uses the new builds. Deployment metadata can change the compressed size even when host sources stay the same.

| Storefront | Old native | New native | Native change | Original linked | Old gap | Replay gap | New linked | New gap |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Angular Rspack | 65,054 | 65,054 | +0 | 65,168 | +0.175% | +0.175% | 65,165 | +0.171% |
| Angular Vite | 65,051 | 65,264 | +213 | 65,315 | +0.406% | +0.078% | 65,324 | +0.092% |
| React Rsbuild | 77,942 | 78,565 | +623 | 78,661 | +0.922% | +0.122% | 78,652 | +0.111% |
| React mixed | 76,007 | 76,532 | +525 | 76,629 | +0.818% | +0.127% | 76,629 | +0.127% |
| React Webpack | 77,981 | 78,513 | +532 | 78,614 | +0.812% | +0.129% | 78,615 | +0.130% |
| React SSR | 74,947 | 77,906 | +2,959 | 79,034 | +5.453% | +1.448% | 79,038 | +1.453% |
| TanStack Router | 105,975 | 106,556 | +581 | 106,737 | +0.719% | +0.170% | 106,737 | +0.170% |

The six client-rendered stores stayed under 0.5% at both checkpoints. The SSR control gained 2,959 bytes. Its linked counterpart gained four bytes. That leaves 1,132 extra bytes. A reduction of 743 bytes would put SSR strictly below 0.5% at the current native size.

The SSR control requested 11 scripts. The linked client requested seven. Both load the features before hydration. The linked runtime validates remote registrations and includes deployment metadata. The browser downloads the compressed responses separately. These totals cannot isolate the effect of each difference.

The [original comparison](../../ad0f310ad5a4f1770d09acac6088dceb93ee3fea/1ac708dbb/comparison.json), [fixed-release replay](replay.json) and [fresh comparison](comparison.json) use the same compiler versions. The [method](../../../release/#compare-both-clients-with-the-same-optimizer) explains how to reproduce the local check. Use the current comparison script with the measured source checkout for the optional replay.
