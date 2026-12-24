// The text, links and icons of the Zephyr starter page. This file has no markup and no framework.
// The source is packages/starter-page in ZephyrCloudIO/zephyr-showcase. Each starter holds a copy.
export const LINKS = {
    site: 'https://zephyr-cloud.io',
    docs: 'https://docs.zephyr-cloud.io',
    dashboard: 'https://app.zephyr-cloud.io',
    examples: 'https://github.com/ZephyrCloudIO/zephyr-showcase',
    status: 'https://status.zephyr-cloud.io',
};
export const degitCommand = (slug) => `npx degit ZephyrCloudIO/zephyr-showcase/${slug} my-app`;
export const pluginSteps = (name, call) => [
    { title: 'Install', detail: `pnpm add -D ${name}` },
    { title: 'Import', detail: 'withZephyr' },
    { title: 'Call', detail: call },
];
/** The shared configs in tab order. The Vite tab shows the Vite plugin of the framework. */
export const bundlerConfigs = (vitePlugin) => [
    {
        id: 'vite',
        label: 'Vite',
        file: 'vite.config.ts',
        lines: [
            " import { defineConfig } from 'vite'",
            ` ${vitePlugin.import}`,
            "+import { withZephyr } from 'vite-plugin-zephyr'",
            ' ',
            ' export default defineConfig({',
            `-  plugins: [${vitePlugin.call}],`,
            `+  plugins: [${vitePlugin.call}, withZephyr()],`,
            ' })',
        ],
        steps: pluginSteps('vite-plugin-zephyr', 'withZephyr() in plugins'),
    },
    {
        id: 'rspack',
        label: 'Rspack',
        file: 'rspack.config.ts',
        lines: [
            " import { defineConfig } from '@rspack/cli'",
            "+import { withZephyr } from 'zephyr-rspack-plugin'",
            ' ',
            ' const config = defineConfig({',
            "   entry: { main: './src/main.tsx' },",
            ' })',
            ' ',
            '-export default config',
            '+export default withZephyr()(config)',
        ],
        steps: pluginSteps('zephyr-rspack-plugin', 'withZephyr()(config)'),
    },
    {
        id: 'rollup',
        label: 'Rollup',
        file: 'rollup.config.mjs',
        lines: [
            " import resolve from '@rollup/plugin-node-resolve'",
            "+import { withZephyr } from 'rollup-plugin-zephyr'",
            ' ',
            ' export default {',
            "   input: 'src/index.tsx',",
            "   output: { file: 'dist/index.js' },",
            '-  plugins: [resolve()],',
            '+  plugins: [resolve(), withZephyr()],',
            ' }',
        ],
        steps: pluginSteps('rollup-plugin-zephyr', 'withZephyr() in plugins'),
    },
    {
        id: 'rolldown',
        label: 'Rolldown',
        file: 'rolldown.config.mjs',
        lines: [
            " import { defineConfig } from 'rolldown'",
            "+import { withZephyr } from 'zephyr-rolldown-plugin'",
            ' ',
            ' export default defineConfig({',
            "   input: 'src/main.tsx',",
            '+  plugins: [withZephyr()],',
            ' })',
        ],
        steps: pluginSteps('zephyr-rolldown-plugin', 'withZephyr() in plugins'),
    },
    {
        id: 'parcel',
        label: 'Parcel',
        file: '.parcelrc',
        lines: [
            ' {',
            '-  "extends": "@parcel/config-default"',
            '+  "extends": "@parcel/config-default",',
            '+  "reporters": ["parcel-reporter-zephyr"]',
            ' }',
        ],
        steps: [
            { title: 'Install', detail: 'pnpm add -D parcel-reporter-zephyr' },
            { title: 'Add', detail: 'the reporter to .parcelrc' },
            { title: 'Build', detail: 'parcel build index.html' },
        ],
    },
    {
        id: 'nitro',
        label: 'Nitro',
        file: 'nitro.config.ts',
        lines: [
            " import { defineNitroConfig } from 'nitro/config'",
            ' ',
            ' export default defineNitroConfig({',
            "+  preset: 'zephyr',",
            "   serverEntry: './src/server.ts',",
            '+  zephyr: { deployOnBuild: true },',
            ' })',
        ],
        steps: [
            { title: 'Install', detail: 'pnpm add -D zephyr-agent' },
            { title: 'Set', detail: "preset: 'zephyr'" },
            { title: 'Build', detail: 'nitro build' },
        ],
    },
];
export const CONFIG_VIEWS = [
    { id: 'before', label: 'Before' },
    { id: 'after', label: 'With Zephyr' },
    { id: 'split', label: 'Split' },
];
export const DEPLOY_STAGES = [
    {
        icon: 'package',
        name: 'Build',
        note: 'your bundler',
        text: 'Your bundler writes its normal output. The Zephyr plugin reads the emitted files at the end of the build.',
        facts: [
            { term: 'Input', value: 'your source' },
            { term: 'Output', value: 'static assets' },
            { term: 'Config', value: 'unchanged' },
            { term: 'Command', value: 'pnpm build' },
        ],
    },
    {
        icon: 'hash',
        name: 'Hash & Upload',
        note: 'changed files only',
        text: 'Zephyr hashes each asset. It uploads only the files that the edge does not have.',
        facts: [
            { term: 'Key', value: 'content hash' },
            { term: 'Uploads', value: 'new files' },
            { term: 'Reuses', value: 'known files' },
            { term: 'Unit', value: 'one asset' },
        ],
    },
    {
        icon: 'globe',
        name: 'Edge Deploy',
        note: 'one URL per build',
        text: 'Zephyr publishes the uploaded asset map to the edge network and creates a URL for this exact build. No origin server starts or restarts.',
        facts: [
            { term: 'Publishes', value: 'an asset map' },
            { term: 'Creates', value: 'a build URL' },
            { term: 'Origin server', value: 'none' },
            { term: 'Snapshot', value: 'immutable' },
        ],
    },
    {
        icon: 'lock',
        name: 'Immutable Version',
        note: 'never overwritten',
        text: 'Each build keeps its own version and URL. A later build does not change it.',
        facts: [
            { term: 'Version', value: 'one per build' },
            { term: 'Linked to', value: 'commit, branch' },
            { term: 'Overwritten', value: 'never' },
            { term: 'Compare', value: 'in dashboard' },
        ],
    },
    {
        icon: 'rocket',
        name: 'Promote',
        note: 'your environments',
        text: 'Point an environment such as staging or production at a version. Zephyr serves the files that you tested.',
        facts: [
            { term: 'Moves', value: 'a pointer' },
            { term: 'Rebuild', value: 'none' },
            { term: 'Targets', value: 'tags, envs' },
            { term: 'Undo', value: 'roll back' },
        ],
    },
];
/** Sample data, newest first. The page must show the "Sample data" label next to it. */
export const SAMPLE_VERSIONS = [
    { version: 'v1.4.2', source: 'a91f3c2 · main' },
    { version: 'v1.4.1', source: '7c20e9b · main' },
    { version: 'v1.4.0', source: 'e03d5aa · main' },
];
export const CAPABILITIES = [
    {
        icon: 'zap',
        title: 'Sub-Second Edge Deploys',
        text: 'Zephyr uploads only the changed asset hashes. A deploy updates a pointer at the edge.',
        note: 'changed files only',
    },
    {
        icon: 'undo',
        title: 'Instant Rollbacks',
        text: 'Each build is an immutable version. Roll back or roll forward with one click.',
        note: 'no rebuild',
    },
    {
        icon: 'blocks',
        title: 'Edge Module Federation',
        text: 'The edge resolves each remote per environment. Update a remote and the host needs no rebuild.',
        note: 'remotes resolved at runtime',
    },
    {
        icon: 'cloud',
        title: 'Bring Your Own Cloud',
        text: 'Run the same workflow on your own cloud account. Your assets stay in your infrastructure.',
        tags: ['AWS', 'Cloudflare', 'Fastly', 'Akamai'],
    },
];
export const NEXT_STEPS = [
    {
        icon: 'store',
        title: 'Federated eCommerce Storefront',
        path: 'module-federation/*',
        detail: 'Zephyr Store · 5 remotes',
        href: `${LINKS.examples}/tree/main/module-federation`,
    },
    {
        icon: 'blocks',
        title: 'Build Systems',
        path: 'build-systems/*',
        detail: 'Nx · Turborepo · Vite+',
        href: `${LINKS.examples}/tree/main/build-systems`,
    },
];
export const FOOTER_COLUMNS = [
    {
        title: 'Developers',
        links: [
            { label: 'Documentation', href: LINKS.docs },
            { label: 'Examples', href: LINKS.examples },
            { label: 'CLI reference', href: `${LINKS.docs}/reference/cli` },
            { label: 'Changelog', href: `${LINKS.site}/changelog` },
        ],
    },
    {
        title: 'Community',
        links: [
            { label: 'Discord', href: 'https://discord.gg/zephyrcloud' },
            { label: 'GitHub', href: 'https://github.com/ZephyrCloudIO' },
            { label: 'X (Twitter)', href: 'https://x.com/ZephyrCloudIO' },
            { label: 'YouTube', href: 'https://www.youtube.com/@zephyrcloud' },
        ],
    },
    {
        title: 'Company',
        links: [
            { label: 'About', href: `${LINKS.site}/about` },
            { label: 'Blog', href: `${LINKS.site}/blog` },
            { label: 'Careers', href: `${LINKS.site}/careers` },
            { label: 'Contact', href: `${LINKS.site}/contact` },
        ],
    },
];
/** SVG path data for stroke icons on a 24 by 24 grid. */
export const ICONS = {
    arrow: 'M7 17 17 7M8 7h9v9',
    blocks: 'M10 21V8a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5a1 1 0 0 0-1-1H3M15 3h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z',
    check: 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M8.5 12l2.5 2.5 4.5-5',
    cloud: 'M17.5 19H9a7 7 0 1 1 6.7-9h1.8a4.5 4.5 0 1 1 0 9Z',
    copy: 'M10 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM4 16a2 2 0 0 1-1-2V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 1',
    file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8ZM14 2v6h6M10 13l-2 2 2 2M14 13l2 2-2 2',
    globe: 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M3 12h18M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18',
    hash: 'M4 9h16M4 15h16M10 3 8 21M16 3l-2 18',
    history: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2',
    lock: 'M6 11h12a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2ZM8 11V7a4 4 0 0 1 8 0v4',
    package: 'm12 3 8 4.5v9L12 21l-8-4.5v-9ZM4 7.5l8 4.5 8-4.5M12 12v9M8 5.3l8 4.5',
    rocket: 'M9 15l-3-3a22 22 0 0 1 2-4A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22 22 0 0 1-4 2ZM9 12H4s.6-3 2-4c1.6-1 5 0 5 0M12 15v5s3-.6 4-2c1-1.6 0-5 0-5M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 0 0-2.9-.1Z',
    store: 'M4 10v10h16V10M3 9l2-6h14l2 6a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0ZM9 20v-5h6v5',
    undo: 'M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3',
    zap: 'M13 2 4 14h7l-1 8 9-12h-7Z',
};
