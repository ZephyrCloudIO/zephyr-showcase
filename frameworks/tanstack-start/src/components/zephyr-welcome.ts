// The Zephyr starter page: one HTML string, no framework and no client script.
// The tabs, stages and version list are radio groups that CSS reads with :has().
// Source: packages/starter-page in ZephyrCloudIO/zephyr-showcase. The other copies are generated.

export type ConfigId =
  | 'vite'
  | 'rspack'
  | 'rollup'
  | 'rolldown'
  | 'parcel'
  | 'nitro'
  | 'astro'
  | 'modernjs'
  | 'rspress'
  | 'tanstack'
  | 'tsdown';

export interface StackItem {
  name: string;
  href: string;
  /** Inline SVG or an <img> tag. */
  logo: string;
}

export interface ZephyrWelcomeOptions {
  /** Stack name in the headline, for example "React + Vite". */
  title: string;
  /** Path of this starter in the zephyr-showcase repository. */
  slug: string;
  /** The config tab that opens first. */
  config: ConfigId;
  /** One or two logos for the lockup. Zephyr is added last. */
  stack: StackItem[];
  typescript?: boolean;
  /** The framework plugin in the Vite tab. */
  vitePlugin?: { import: string; call: string };
  /** The Zephyr call in the Vite tab. */
  zephyrCall?: string;
  headline?: string;
  tagline?: string;
  /** Set to false when the framework draws its own navigation bar. */
  nav?: boolean;
}

interface Config {
  label: string;
  file: string;
  /** Diff lines. The first character is ' ', '-' or '+'. */
  lines: string[];
  steps: [title: string, detail: string][];
}

const REPO = 'https://github.com/ZephyrCloudIO/zephyr-showcase';
const APP = 'https://app.zephyr-cloud.io';
const DOCS = 'https://docs.zephyr-cloud.io';
const SITE = 'https://zephyr-cloud.io';
const SHARED_CONFIGS: ConfigId[] = ['vite', 'rspack', 'rollup', 'rolldown', 'parcel', 'nitro'];

const plugin = (name: string, call: string): Config['steps'] => [
  ['Install', `pnpm add -D ${name}`],
  ['Import', 'withZephyr'],
  ['Call', call],
];

function configs(options: ZephyrWelcomeOptions): Record<ConfigId, Config> {
  const vite = options.vitePlugin ?? {
    import: "import react from '@vitejs/plugin-react'",
    call: 'react()',
  };
  return {
    vite: {
      label: 'Vite',
      file: 'vite.config.ts',
      lines: [
        " import { defineConfig } from 'vite'",
        ` ${vite.import}`,
        "+import { withZephyr } from 'vite-plugin-zephyr'",
        ' ',
        ' export default defineConfig({',
        `-  plugins: [${vite.call}],`,
        `+  plugins: [${vite.call}, ${options.zephyrCall ?? 'withZephyr()'}],`,
        ' })',
      ],
      steps: plugin('vite-plugin-zephyr', 'withZephyr() in plugins'),
    },
    rspack: {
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
      steps: plugin('zephyr-rspack-plugin', 'withZephyr()(config)'),
    },
    rollup: {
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
      steps: plugin('rollup-plugin-zephyr', 'withZephyr() in plugins'),
    },
    rolldown: {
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
      steps: plugin('zephyr-rolldown-plugin', 'withZephyr() in plugins'),
    },
    parcel: {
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
        ['Install', 'pnpm add -D parcel-reporter-zephyr'],
        ['Add', 'the reporter to .parcelrc'],
        ['Build', 'parcel build index.html'],
      ],
    },
    nitro: {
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
        ['Install', 'pnpm add -D zephyr-agent'],
        ['Set', "preset: 'zephyr'"],
        ['Build', 'nitro build'],
      ],
    },
    astro: {
      label: 'Astro',
      file: 'astro.config.mjs',
      lines: [
        " import { defineConfig } from 'astro/config'",
        "+import { withZephyr } from 'zephyr-astro-integration'",
        ' ',
        ' export default defineConfig({',
        "   site: 'https://example.com',",
        '+  integrations: [withZephyr()],',
        ' })',
      ],
      steps: plugin('zephyr-astro-integration', 'withZephyr() in integrations'),
    },
    modernjs: {
      label: 'Modern.js',
      file: 'modern.config.ts',
      lines: [
        " import { appTools, defineConfig } from '@modern-js/app-tools'",
        "+import { withZephyr } from 'zephyr-modernjs-plugin'",
        ' ',
        ' export default defineConfig({',
        "-  plugins: [appTools({ bundler: 'rspack' })],",
        "+  plugins: [appTools({ bundler: 'rspack' }), withZephyr()],",
        ' })',
      ],
      steps: plugin('zephyr-modernjs-plugin', 'withZephyr() in plugins'),
    },
    rspress: {
      label: 'Rspress',
      file: 'rspress.config.ts',
      lines: [
        " import { defineConfig } from 'rspress/config'",
        "+import { withZephyr } from 'zephyr-rspress-plugin'",
        ' ',
        ' export default defineConfig({',
        "   root: 'docs',",
        '   ssg: true,',
        '+  plugins: [withZephyr()],',
        ' })',
      ],
      steps: plugin('zephyr-rspress-plugin', 'withZephyr() in plugins'),
    },
    tanstack: {
      label: 'TanStack Start',
      file: 'vite.config.ts',
      lines: [
        " import { defineConfig } from 'vite'",
        " import { tanstackStart } from '@tanstack/react-start/plugin/vite'",
        "+import { withZephyrTanstackStart } from 'vite-plugin-tanstack-start-zephyr'",
        ' ',
        ' export default defineConfig({',
        '-  plugins: [tanstackStart()],',
        '+  plugins: [tanstackStart(), withZephyrTanstackStart()],',
        ' })',
      ],
      steps: [
        ['Install', 'pnpm add -D vite-plugin-tanstack-start-zephyr'],
        ['Import', 'withZephyrTanstackStart'],
        ['Call', 'it last in plugins'],
      ],
    },
    tsdown: {
      label: 'tsdown',
      file: 'tsdown.config.ts',
      lines: [
        " import { defineConfig } from 'tsdown'",
        "+import { withZephyr } from 'zephyr-rolldown-plugin'",
        ' ',
        ' export default defineConfig({',
        "   entry: ['./src/main.tsx'],",
        "   platform: 'browser',",
        '+  // tsdown.config.ts also adapts the asset paths.',
        '+  plugins: [withZephyr()],',
        ' })',
      ],
      steps: plugin('zephyr-rolldown-plugin', 'withZephyr() in plugins'),
    },
  };
}

const STAGES = [
  {
    icon: 'package',
    name: 'Build',
    note: 'your bundler',
    text: 'Your bundler writes its normal output. The Zephyr plugin reads the emitted files at the end of the build.',
    facts: [
      ['Input', 'your source'],
      ['Output', 'static assets'],
      ['Config', 'unchanged'],
      ['Command', 'pnpm build'],
    ],
  },
  {
    icon: 'hash',
    name: 'Hash &amp; Upload',
    note: 'changed files only',
    text: 'Zephyr hashes each asset. It uploads only the files that the edge does not have.',
    facts: [
      ['Key', 'content hash'],
      ['Uploads', 'new files'],
      ['Reuses', 'known files'],
      ['Unit', 'one asset'],
    ],
  },
  {
    icon: 'globe',
    name: 'Edge Deploy',
    note: 'one URL per build',
    text: 'Zephyr publishes the uploaded asset map to the edge network and creates a URL for this exact build. No origin server starts or restarts.',
    facts: [
      ['Publishes', 'an asset map'],
      ['Creates', 'a build URL'],
      ['Origin server', 'none'],
      ['Snapshot', 'immutable'],
    ],
  },
  {
    icon: 'lock',
    name: 'Immutable Version',
    note: 'never overwritten',
    text: 'Each build keeps its own version and URL. A later build does not change it.',
    facts: [
      ['Version', 'one per build'],
      ['Linked to', 'commit, branch'],
      ['Overwritten', 'never'],
      ['Compare', 'in dashboard'],
    ],
  },
  {
    icon: 'rocket',
    name: 'Promote',
    note: 'your environments',
    text: 'Point an environment such as staging or production at a version. Zephyr serves the files that you tested.',
    facts: [
      ['Moves', 'a pointer'],
      ['Rebuild', 'none'],
      ['Targets', 'tags, envs'],
      ['Undo', 'roll back'],
    ],
  },
];

const VERSIONS = [
  ['v1.4.2', 'a91f3c2 · main'],
  ['v1.4.1', '7c20e9b · main'],
  ['v1.4.0', 'e03d5aa · main'],
];

const ICONS: Record<string, string> = {
  arrow: '<path d="M7 17 17 7M8 7h9v9"/>',
  blocks: '<path d="M10 21V8a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5a1 1 0 0 0-1-1H3"/><rect x="14" y="3" width="7" height="7" rx="1"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.7-9h1.8a4.5 4.5 0 1 1 0 9Z"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 16a2 2 0 0 1-1-2V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 1"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M10 13l-2 2 2 2M14 13l2 2-2 2"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18"/>',
  hash: '<path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/>',
  history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  package: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9ZM4 7.5l8 4.5 8-4.5M12 12v9M8 5.3l8 4.5"/>',
  rocket: '<path d="M9 15l-3-3a22 22 0 0 1 2-4A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22 22 0 0 1-4 2ZM9 12H4s.6-3 2-4c1.6-1 5 0 5 0M12 15v5s3-.6 4-2c1-1.6 0-5 0-5M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 0 0-2.9-.1Z"/>',
  store: '<path d="M4 10v10h16V10M3 9l2-6h14l2 6a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0ZM9 20v-5h6v5"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  zap: '<path d="M13 2 4 14h7l-1 8 9-12h-7Z"/>',
};

const icon = (name: string, size = 16) =>
  `<svg class="zw-icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

const TYPESCRIPT =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="2" fill="#3178c6"/><path fill="#fff" d="M5 11.5h8v2.1h-2.8V21H7.8v-7.4H5ZM14.2 20.7v-2.5c.8.6 1.7.9 2.6.9 1 0 1.5-.3 1.5-.9 0-.5-.4-.8-1.7-1.3-1.7-.6-2.5-1.4-2.5-2.8 0-1.7 1.3-2.8 3.5-2.8 1 0 1.9.1 2.6.5v2.3c-.7-.5-1.5-.7-2.3-.7-.9 0-1.4.3-1.4.8s.4.7 1.5 1.1c1.9.7 2.8 1.5 2.8 3 0 1.9-1.4 2.9-3.8 2.9-1.1 0-2-.2-2.8-.5Z"/></svg>';

const ZEPHYR =
  '<svg viewBox="0 0 30 30" aria-hidden="true"><path fill="#10b981" fill-rule="evenodd" clip-rule="evenodd" d="M23.4 15c0 4.64-3.76 8.4-8.4 8.4-1.77 0-3.41-.55-4.77-1.48l-2.46 2.46c4.64 3.58 11.34 3.25 15.6-1 3.19-3.19 4.18-7.76 2.96-11.8-.2-.65.04-1.37.63-1.71.7-.4 1.59-.11 1.84.65.46 1.41.71 2.92.71 4.49 0 4.01-1.62 7.64-4.25 10.26l-.06.06c-2.62 2.59-6.23 4.19-10.2 4.19-1.74 0-3.41-.31-4.95-.87l-.73-.29-.12-.05c-1.34-.51-2.7-.93-4.08-1.27-.68-.17-1.37-.32-2.06-.45-.64-.12-.9-.91-.44-1.38l5.46-5.46A8.37 8.37 0 016.59 15c0-4.64 3.76-8.4 8.4-8.4 1.77 0 3.41.55 4.77 1.48l2.46-2.46C17.58 2.03 10.88 2.37 6.62 6.63 3.43 9.82 2.44 14.39 3.66 18.43c.2.65-.04 1.37-.63 1.71-.7.4-1.59.11-1.84-.65A14.47 14.47 0 01.48 15C.48 10.99 2.11 7.36 4.74 4.73 7.37 2.11 10.99.48 15 .48c1.74 0 3.41.31 4.95.87l.73.29.12.05c1.34.51 2.7.93 4.08 1.27.68.17 1.37.32 2.06.45.64.12.9.91.44 1.38l-5.46 5.46A8.37 8.37 0 0123.4 15zM14.85 20.73c3.16 0 5.73-2.57 5.73-5.73 0-.99-.25-1.92-.69-2.73l-7.77 7.77c.81.44 1.74.69 2.73.69zm0-11.46c-3.16 0-5.73 2.57-5.73 5.73 0 1.07.29 2.07.8 2.92l7.85-7.85a5.7 5.7 0 00-2.92-.8z"/></svg>';

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const link = (href: string, content: string, className = '') =>
  `<a href="${href}" target="_blank" rel="noreferrer"${className && ` class="${className}"`}>${content}</a>`;

const copyButton = (value: string, label: string, className = '') =>
  `<button type="button" class="zw-button ${className}" data-copy="${escape(value).replace(/\n/g, '&#10;')}" onclick="var b=this,s=b.lastElementChild,t=s.textContent;navigator.clipboard.writeText(b.dataset.copy).then(function(){s.textContent='Copied';setTimeout(function(){s.textContent=t},2000)},function(){s.textContent='Copy failed';setTimeout(function(){s.textContent=t},2000)})">${icon('copy')}<span aria-live="polite">${label}</span></button>`;

const radio = (group: string, id: string, checked: boolean) =>
  `<input class="zw-radio" type="radio" name="zw-${group}" id="zw-${group}-${id}"${checked ? ' checked' : ''}>`;

const heading = (eyebrow: string, title: string, text: string) =>
  `<div class="zw-head"><p class="zw-eyebrow">${eyebrow}</p><h2>${title}</h2><p>${text}</p></div>`;

function pane(config: Config, side: 'before' | 'after') {
  const hidden = side === 'before' ? '+' : '-';
  const mark = side === 'before' ? '-' : '+';
  const lines = config.lines.filter((line) => line[0] !== hidden);
  const added = config.lines.filter((line) => line[0] === '+').length;
  const badge =
    side === 'before'
      ? '<span class="zw-badge">Before</span>'
      : `<span class="zw-badge zw-green">With Zephyr · +${added} lines</span>`;
  const rows = lines
    .map(
      (line, index) =>
        `<span class="zw-line${line[0] === mark ? ` zw-${side}` : ''}"><i>${index + 1}</i><b>${line[0] === mark ? (mark === '-' ? '−' : '+') : ''}</b><code>${escape(line.slice(1)) || ' '}</code></span>`
    )
    .join('');
  return `<div class="zw-pane zw-pane-${side}"><div class="zw-pane-head">${icon('file', 14)}<code>${config.file}</code>${badge}</div><div class="zw-code" tabindex="0" role="region" aria-label="${config.file}, ${side === 'before' ? 'before' : 'with Zephyr'}">${rows}</div></div>`;
}

function inspector(options: ZephyrWelcomeOptions) {
  const all = configs(options);
  const ids = [options.config, ...SHARED_CONFIGS.filter((id) => id !== options.config)];
  const rules = ids
    .map((id) => `.zw .zw-inspector:has(#zw-tab-${id}:checked) .zw-for-${id}{display:flex}`)
    .join('');
  const copies = ids
    .map((id) => {
      const after = all[id].lines.filter((line) => line[0] !== '-').map((line) => line.slice(1));
      return copyButton(after.join('\n'), 'Copy Config', `zw-choice zw-for-${id}`);
    })
    .join('');
  return `<section class="zw-section">${heading('Integration inspector', '3 Lines to Edge', 'Pick your bundler and compare the config before and after Zephyr. For most bundlers, the change is one install, one import and one function call.')}
<style>${rules}</style>
<div class="zw-card zw-inspector">
<div class="zw-toolbar">
<fieldset class="zw-tabs"><legend>Bundler</legend>${ids.map((id) => `${radio('tab', id, id === options.config)}<label for="zw-tab-${id}">${all[id].label}</label>`).join('')}</fieldset>
<fieldset class="zw-views"><legend>Config view</legend>${([
    ['before', 'Before'],
    ['after', 'With Zephyr'],
    ['split', 'Split'],
  ] as const)
    .map(([id, label]) => `${radio('view', id, id === 'split')}<label for="zw-view-${id}">${label}</label>`)
    .join('')}</fieldset>
${copies}
</div>
${ids
  .map(
    (id) =>
      `<div class="zw-choice zw-config zw-for-${id}"><div class="zw-diff">${pane(all[id], 'before')}${pane(all[id], 'after')}</div><ol class="zw-steps">${all[id].steps.map(([title, detail], index) => `<li><i>${index + 1}</i><b>${title}</b><code>${escape(detail)}</code></li>`).join('')}</ol></div>`
  )
  .join('')}
</div></section>`;
}

function pipeline() {
  const rules = STAGES.map(
    (_, index) =>
      `.zw .zw-pipeline:has(#zw-stage-${index + 1}:checked) .zw-detail-${index + 1}{display:block}`
  ).join('');
  const versionRules = VERSIONS.map(
    (_, index) =>
      `.zw .zw-versions:has(#zw-version-${index}:checked) .zw-version-${index}{border-color:#10b98180;background:#10b9811a}` +
      `.zw .zw-versions:has(#zw-version-${index}:checked) .zw-version-${index} .zw-live{display:inline-flex}` +
      `.zw .zw-versions:has(#zw-version-${index}:checked) .zw-version-${index} .zw-roll{display:none}`
  ).join('');
  return `<section class="zw-section zw-pipeline">${heading('5-stage deploy pipeline', 'From pnpm build to a promoted edge version', 'Select a stage to inspect it. Then roll back to a previous version and watch the edge switch with no rebuild.')}
<style>${rules}${versionRules}</style>
<div class="zw-card zw-stages-card"><div class="zw-card-head"><h3>Deploy pipeline</h3><span class="zw-badge">How each build works</span></div>
<fieldset class="zw-stages"><legend>Pipeline stage</legend>${STAGES.map((stage, index) => `${radio('stage', String(index + 1), index === 2)}<label for="zw-stage-${index + 1}"><span class="zw-stage-icon">${icon(stage.icon, 20)}</span><b>${index + 1}. ${stage.name}</b><code>${stage.note}</code></label>`).join('')}</fieldset></div>
<div class="zw-explorer">
<div class="zw-card zw-details">${STAGES.map((stage, index) => `<div class="zw-detail zw-detail-${index + 1}"><div class="zw-card-head"><i>${index + 1}</i><h3>${stage.name}</h3><code>stage ${index + 1} of 5</code></div><p>${stage.text}</p><dl>${stage.facts.map(([term, value]) => `<div><dt>${term}</dt><dd>${value}</dd></div>`).join('')}</dl></div>`).join('')}</div>
<div class="zw-card zw-versions"><div class="zw-card-head">${icon('history', 18)}<h3>Version History</h3><span class="zw-badge">Sample data</span></div>
<fieldset><legend>Live version in this sample</legend>${VERSIONS.map(([version, detail], index) => `${radio('version', String(index), index === 0)}<label class="zw-version zw-version-${index}" for="zw-version-${index}"><span><b>${version}</b><code>${detail}</code></span><span class="zw-live">${icon('check')}Live</span><span class="zw-roll">${icon('undo', 14)}${index === 0 ? 'Restore' : 'Roll back'}</span></label>`).join('')}</fieldset>
<p class="zw-note"><b>No rebuild</b>One click points the edge at an existing immutable version. Zephyr does not redeploy the files.</p></div>
</div></section>`;
}

function platform() {
  const cards = [
    ['zap', 'Sub-Second Edge Deploys', 'Zephyr uploads only the changed asset hashes. A deploy updates a pointer at the edge.', '<code>changed files only</code>'],
    ['undo', 'Instant Rollbacks', 'Each build is an immutable version. Roll back or roll forward with one click.', '<code>no rebuild</code>'],
    ['blocks', 'Edge Module Federation', 'The edge resolves each remote per environment. Update a remote and the host needs no rebuild.', '<code>remotes resolved at runtime</code>'],
    ['cloud', 'Bring Your Own Cloud', 'Run the same workflow on your own cloud account. Your assets stay in your infrastructure.', '<span>AWS</span><span>Cloudflare</span><span>Fastly</span><span>Akamai</span>'],
  ] as const;
  return `<section class="zw-section">${heading('Platform discovery', 'One plugin today. The whole platform when you need it.', 'This starter uses one capability. These are the next four.')}
<div class="zw-grid">${cards.map(([name, title, text, foot]) => `<article class="zw-card"><span class="zw-tile">${icon(name, 20)}</span><h3>${title}</h3><p>${text}</p><div class="zw-foot">${foot}</div></article>`).join('')}</div>
<div class="zw-next"><div><p class="zw-eyebrow">Next step</p><h2>Ready to compose more than one app?</h2><p>Move from a standalone starter to a federated storefront. Zephyr deploys every remote.</p></div>
${link(`${REPO}/tree/main/module-federation`, `<span class="zw-tile">${icon('store', 18)}</span>${icon('arrow')}<b>Federated eCommerce Storefront</b><code>module-federation/*</code><small>Zephyr Store · 5 remotes</small>`)}
${link(`${REPO}/tree/main/build-systems`, `<span class="zw-tile">${icon('blocks', 18)}</span>${icon('arrow')}<b>Build Systems</b><code>build-systems/*</code><small>Nx · Turborepo · Vite+</small>`)}
</div></section>`;
}

const FOOTER = [
  ['Developers', [['Documentation', DOCS], ['Examples', REPO], ['CLI reference', `${DOCS}/reference/cli`], ['Changelog', `${SITE}/changelog`]]],
  ['Community', [['Discord', 'https://discord.gg/zephyrcloud'], ['GitHub', 'https://github.com/ZephyrCloudIO'], ['X (Twitter)', 'https://x.com/ZephyrCloudIO'], ['YouTube', 'https://www.youtube.com/@zephyrcloud']]],
  ['Company', [['About', `${SITE}/about`], ['Blog', `${SITE}/blog`], ['Careers', `${SITE}/careers`], ['Contact', `${SITE}/contact`]]],
] as const;

export interface ZephyrWelcomeParts {
  css: string;
  /** Navigation and hero. */
  intro: string;
  /** Every section after the hero, and the footer. */
  details: string;
}

/** The page in parts, for apps that put their own section after the hero inside `.zw`. */
export function zephyrWelcomeParts(options: ZephyrWelcomeOptions): ZephyrWelcomeParts {
  const command = `npx degit ZephyrCloudIO/zephyr-showcase/${options.slug} my-app`;
  const zephyr = { name: 'Zephyr Cloud', href: SITE, logo: ZEPHYR };
  const stack = [...options.stack, zephyr];
  const pills = options.typescript === false ? stack : [...options.stack, { name: 'TypeScript', href: 'https://www.typescriptlang.org', logo: TYPESCRIPT }, zephyr];
  const tool = configs(options)[options.config].label;
  const nav = `<header class="zw-nav">${link(SITE, `<span class="zw-mark">${ZEPHYR}</span>Zephyr Cloud`, 'zw-brand')}<span class="zw-edge">Always on edge</span><nav aria-label="Zephyr Cloud">${link(DOCS, 'Docs')}${link(APP, 'Dashboard')}${link(REPO, 'Examples')}</nav>${link(APP, `${icon('rocket')}Deploy Free`, 'zw-button zw-primary')}</header>`;
  return {
    css: CSS,
    intro: `${options.nav === false ? '' : nav}
<section class="zw-hero">
<div class="zw-lockup">${stack.map((item) => link(item.href, `<span class="zw-logo">${item.logo}</span><span class="zw-sr">${item.name}</span>`)).join('<i aria-hidden="true">+</i>')}</div>
<p class="zw-slug"><code>${options.slug}</code> · Standalone starter</p>
<h1>${options.headline ?? `Ship ${options.title} to the Edge in Seconds`}</h1>
<p class="zw-tagline">${options.tagline ?? `Add one plugin. Every build becomes an immutable, versioned edge deployment with instant rollback. You keep your ${tool} config and your pipeline.`}</p>
<ul class="zw-pills">${pills.map((item) => `<li><span class="zw-logo">${item.logo}</span>${item.name}</li>`).join('')}</ul>
<div class="zw-cli"><code><b>$</b> ${command}</code>${copyButton(command, 'Copy')}</div>
<p class="zw-hint">Then run <code>pnpm install &amp;&amp; pnpm build</code> and open the live Zephyr URL from your terminal.</p>
</section>`,
    details: `${inspector(options)}${pipeline()}${platform()}
<footer class="zw-footer"><div class="zw-footer-top"><div>${link(SITE, `<span class="zw-mark">${ZEPHYR}</span>Zephyr Cloud`, 'zw-brand')}<p>The fastest way from a build to the edge. It works with the bundler you use today.</p></div>
${FOOTER.map(([title, links]) => `<div><h2>${title}</h2>${links.map(([label, href]) => link(href, label)).join('')}</div>`).join('')}</div>
<div class="zw-footer-end"><span>© ${new Date().getFullYear()} Zephyr Cloud, Inc.</span><code>${options.slug}</code>${link('https://status.zephyr-cloud.io', 'System status', 'zw-badge')}</div></footer>`,
  };
}

/** The page as one HTML string. Insert it as the only content of the page body. */
export function renderZephyrWelcome(options: ZephyrWelcomeOptions): string {
  const { css, intro, details } = zephyrWelcomeParts(options);
  return `<style>${css}</style><div class="zw">${intro}${details}</div>`;
}

const CSS = `
html:has(.zw){background:#09090b;color-scheme:dark}
body:has(.zw){display:block;place-items:normal;max-width:none;min-height:0;margin:0;padding:0;background:#09090b}
#root:has(.zw),#app:has(.zw){max-width:none;margin:0;padding:0;text-align:left}
.zw{--mono:'JetBrains Mono',ui-monospace,'SF Mono',Menlo,Consolas,monospace;font:400 16px/1.5 Inter,system-ui,-apple-system,'Segoe UI',Helvetica,Arial,sans-serif;color:#fafafa;background:#09090b;text-align:left;-webkit-font-smoothing:antialiased;overflow-wrap:break-word;
&,& *,& *::before,& *::after{box-sizing:border-box}
& :is(h1,h2,h3,p,ul,ol,dl,dd,fieldset,legend,a,b,i,code,small,button,label,li){margin:0;padding:0;border:0;font:inherit;letter-spacing:inherit;color:inherit;background:none;text-decoration:none;list-style:none;min-width:0}
& code{font-family:var(--mono)}
& svg{display:block;flex:none}
& .zw-sr,& legend{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
& .zw-radio{position:absolute;width:1px;height:1px;margin:0;opacity:0;pointer-events:none}
& .zw-radio:focus-visible+label,& a:focus-visible,& button:focus-visible,& .zw-code:focus-visible{outline:2px solid #34d399;outline-offset:2px}
& fieldset{position:relative}
& label{cursor:pointer}
& .zw-logo{display:inline-flex}
& .zw-logo :is(svg,img){width:100%;height:100%;object-fit:contain}
& .zw-nav{display:flex;align-items:center;gap:28px;height:72px;padding:0 64px;border-bottom:1px solid #ffffff14}
& .zw-brand{display:inline-flex;align-items:center;gap:10px;font-size:17px;font-weight:700;letter-spacing:-.02em;white-space:nowrap}
& .zw-mark{width:28px;height:28px}
& .zw-edge{display:inline-flex;align-items:center;gap:8px;padding:4px 12px;border:1px solid #10b98159;border-radius:99px;background:#10b9811a;color:#34d399;font:500 12px/1.4 var(--mono);white-space:nowrap}
& .zw-edge::before{content:'';width:6px;height:6px;border-radius:50%;background:#34d399}
& .zw-nav nav{display:flex;gap:28px;margin-left:auto;font-size:14px;font-weight:500}
& .zw-nav nav a,& .zw-footer a{color:#a1a1aa}
& .zw-nav nav a:hover,& .zw-footer a:hover{color:#fafafa}
& .zw-button{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:8px 14px;border:1px solid #27272a;border-radius:8px;background:#18181b;font-size:14px;font-weight:600;line-height:1.3;white-space:nowrap;cursor:pointer}
& .zw-button:hover{border-color:#52525b}
& .zw-primary{border-color:#10b981;background:#10b981;color:#022c22;font-weight:600}
& .zw-primary:hover{border-color:#34d399;background:#34d399}
& .zw-hero{display:flex;flex-direction:column;align-items:center;gap:28px;padding:88px 64px;border-bottom:1px solid #ffffff14;background:radial-gradient(48% 50% at 50% 100%,#10b9813d,#10b98100);text-align:center}
& .zw-lockup{display:flex;align-items:center;gap:18px;color:#71717a;font-size:22px}
& .zw-lockup a{display:grid;place-items:center;width:72px;height:72px;border:1px solid #27272a;border-radius:18px;background:#111114;box-shadow:0 12px 32px #ffffff0d}
& .zw-lockup a:last-child{border-color:#10b98159;box-shadow:0 12px 32px #10b98133}
& .zw-lockup .zw-logo{width:42px;height:42px}
& .zw-slug{padding:4px 12px;border:1px solid #27272a;border-radius:99px;background:#111114;color:#a1a1aa;font-size:12px}
& .zw-slug code{color:#34d399}
& h1{max-width:960px;font-size:68px;font-weight:700;letter-spacing:-.04em;line-height:1.05;text-wrap:balance}
& .zw-tagline{max-width:640px;color:#a1a1aa;font-size:18px;line-height:28px}
& .zw-pills{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
& .zw-pills li{display:inline-flex;align-items:center;gap:8px;padding:5px 14px 5px 10px;border:1px solid #27272a;border-radius:99px;background:#111114;font-size:13px;font-weight:500}
& .zw-pills .zw-logo{width:16px;height:16px}
& .zw-cli{display:flex;align-items:center;gap:12px;width:100%;max-width:840px;min-height:58px;padding:8px 8px 8px 20px;border:1px solid #27272a;border-radius:12px;background:#010101;box-shadow:0 12px 32px #0006;text-align:left}
& .zw-cli code{flex:1;overflow:hidden;font-size:14px;text-overflow:ellipsis;white-space:nowrap}
& .zw-cli b{color:#34d399}
& .zw-hint{margin-top:-16px;color:#8b8b94;font-size:13px}
& .zw-hint code{padding:2px 6px;border-radius:4px;background:#18181b;color:#a1a1aa;font-size:12px}
& .zw-section{display:grid;gap:36px;padding:88px 64px;border-bottom:1px solid #ffffff14}
& .zw-section>*{min-width:0}
& .zw-head{display:grid;gap:12px;max-width:1030px}
& .zw-head>p:last-child{max-width:760px;color:#a1a1aa;font-size:17px}
& .zw-eyebrow{color:#34d399;font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase}
& .zw-section h2{font-size:40px;font-weight:700;letter-spacing:-.03em;line-height:1.15;text-wrap:balance}
& .zw-card{border:1px solid #27272a;border-radius:16px;background:#111114}
& .zw-card h3{font-size:16px;font-weight:600}
& .zw-badge{display:inline-flex;align-items:center;padding:3px 10px;border:1px solid #3f3f46;border-radius:99px;background:#18181b;color:#a1a1aa;font-size:12px;font-weight:500;line-height:1.3;white-space:nowrap}
& .zw-green{border-color:#10b98159;background:#10b9811a;color:#34d399}
& .zw-choice{display:none}
& .zw-inspector{overflow:hidden}
& .zw-toolbar{display:flex;align-items:center;gap:8px;padding:12px 16px;border-bottom:1px solid #27272a}
& .zw-tabs{display:flex;flex:1;gap:6px;overflow-x:auto;scrollbar-width:none}
& .zw-tabs label{flex:none;padding:6px 13px;border:1px solid transparent;border-radius:8px;color:#a1a1aa;font-size:13px;font-weight:500;white-space:nowrap}
& .zw-tabs .zw-radio:focus-visible+label{outline-offset:-2px}
& .zw-tabs label:hover{color:#fafafa}
& .zw-tabs .zw-radio:checked+label{border-color:#27272a;background:#18181b;color:#fafafa;font-weight:600}
& .zw-views{display:flex;padding:2px;border-radius:8px;background:#010101}
& .zw-views label{padding:5px 12px;border-radius:6px;color:#8b8b94;font-size:12px;font-weight:500;white-space:nowrap}
& .zw-views .zw-radio:checked+label{background:#18181b;color:#fafafa}
& .zw-config{flex-direction:column}
& .zw-diff{display:flex;gap:16px;padding:20px}
& .zw-pane{flex:1;min-width:0;border:1px solid #18181b;border-radius:10px;background:#010101;overflow:hidden}
& .zw-inspector:has(#zw-view-before:checked) .zw-pane-after,& .zw-inspector:has(#zw-view-after:checked) .zw-pane-before{display:none}
& .zw-pane-head{display:flex;align-items:center;gap:8px;min-height:40px;padding:8px 14px;border-bottom:1px solid #ffffff14;color:#a1a1aa;font-size:12px}
& .zw-pane-head .zw-badge{margin-left:auto}
& .zw-code{display:grid;padding:12px 0;overflow-x:auto}
& .zw-line{display:flex;min-width:max-content;border-left:2px solid transparent;font:400 13px/30px var(--mono);white-space:pre}
& .zw-line i{width:40px;padding-right:12px;color:#8b8b94;font-size:12px;text-align:right}
& .zw-line b{width:18px}
& .zw-line code{padding-right:16px}
& .zw-before{border-color:#f87171;background:#f8717114;color:#fca5a5}
& .zw-after{border-color:#10b981;background:#10b9811a;color:#6ee7b7}
& .zw-steps{display:flex;flex-wrap:wrap;gap:12px 32px;padding:16px 20px;border-top:1px solid #27272a;background:#18181b;font-size:13px}
& .zw-steps li{display:flex;align-items:center;gap:10px}
& .zw-steps i,& .zw-detail .zw-card-head i{display:grid;place-items:center;flex:none;width:22px;height:22px;border:1px solid #10b98159;border-radius:50%;background:#10b9811a;color:#34d399;font:500 11px var(--mono)}
& .zw-steps b{font-weight:600}
& .zw-steps code{color:#a1a1aa;font-size:12px}
& .zw-card-head{display:flex;align-items:center;gap:10px}
& .zw-card-head>:is(.zw-badge,code){margin-left:auto}
& .zw-card-head code{color:#8b8b94;font-size:12px}
& .zw-card-head svg{color:#34d399}
& .zw-stages-card{display:grid;gap:20px;padding:24px}
& .zw-stages{display:grid;grid-template-columns:repeat(5,1fr)}
& .zw-stages label{position:relative;display:grid;justify-items:center;gap:8px;padding:13px 8px;border:1px solid transparent;border-radius:12px;font-size:14px;text-align:center}
& .zw-stages label b{font-weight:600}
& .zw-stages label code{color:#8b8b94;font-size:11px}
& .zw-stages label:hover{border-color:#27272a}
& .zw-stages label:not(:last-child)::after{position:absolute;top:34px;left:calc(50% + 34px);width:calc(100% - 68px);height:1px;background:#10b98180;content:''}
& .zw-stage-icon{display:grid;place-items:center;width:44px;height:44px;border:1px solid #10b98180;border-radius:50%;background:#0b1f19;color:#34d399}
& .zw-stages .zw-radio:checked+label{border-color:#10b98180;background:#18181b}
& .zw-stages .zw-radio:checked+label .zw-stage-icon{background:#10b981;color:#022c22;box-shadow:0 0 20px #10b98166}
& .zw-explorer{display:grid;grid-template-columns:minmax(0,1fr) 460px;align-items:start;gap:20px}
& .zw-details,& .zw-versions{padding:24px}
& .zw-detail{display:none}
& .zw-detail h3{font-size:20px}
& .zw-detail>p{margin:18px 0;color:#a1a1aa;font-size:15px}
& .zw-detail dl{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
& .zw-detail dl div{padding:13px;border-radius:8px;background:#010101}
& .zw-detail dt{color:#8b8b94;font-size:10px;font-weight:600;letter-spacing:.1em;text-transform:uppercase}
& .zw-detail dd{margin-top:8px;font:500 14px/1.4 var(--mono)}
& .zw-versions fieldset{display:grid;gap:12px;margin:12px 0}
& .zw-version{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 15px;border:1px solid #18181b;border-radius:10px;background:#010101}
& .zw-version b{display:block;font:600 14px/1.4 var(--mono)}
& .zw-version code{color:#8b8b94;font-size:11px}
& .zw-roll,& .zw-live{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600;white-space:nowrap}
& .zw-roll{padding:6px 12px;border:1px solid #27272a;border-radius:8px;background:#18181b}
& .zw-version:hover .zw-roll{border-color:#52525b}
& .zw-live{display:none;color:#34d399}
& .zw-note{display:grid;grid-template-columns:auto 1fr;gap:16px;padding:14px 16px;border:1px solid #10b98140;border-radius:10px;background:#10b9811a;color:#a1a1aa;font-size:12px}
& .zw-note b{color:#34d399;font-size:10px;font-weight:600;letter-spacing:.1em;line-height:18px;text-transform:uppercase}
& .zw-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:20px}
& .zw-grid article{display:flex;flex-direction:column;gap:14px;min-height:276px;padding:24px}
& .zw-grid h3{font-size:18px;letter-spacing:-.01em}
& .zw-grid p{color:#a1a1aa;font-size:14px}
& .zw-tile{display:grid;place-items:center;width:44px;height:44px;border:1px solid #10b98140;border-radius:10px;background:#10b9811a;color:#34d399}
& .zw-foot{display:flex;flex-wrap:wrap;gap:6px;margin-top:auto;font-size:11px;font-weight:600}
& .zw-foot code{color:#34d399;font-size:12px;font-weight:400}
& .zw-foot span{padding:2px 7px;border:1px solid #27272a;border-radius:5px;background:#18181b}
& .zw-next{display:grid;grid-template-columns:minmax(0,1fr) 300px 300px;align-items:center;gap:20px;padding:32px 32px 32px 36px;border:1px solid #10b98159;border-radius:20px;background:linear-gradient(90deg,#0b0f0e,#0d2a22)}
& .zw-next>div{display:grid;gap:10px}
& .zw-next h2{font-size:28px}
& .zw-next p:last-child{max-width:520px;color:#a1a1aa;font-size:15px}
& .zw-next a{display:grid;grid-template-columns:1fr auto;gap:6px;padding:20px;border:1px solid #10b98159;border-radius:14px;background:#09090b}
& .zw-next a:hover{border-color:#34d399}
& .zw-next .zw-tile{width:36px;height:36px;margin-bottom:6px}
& .zw-next a>svg{align-self:center;color:#34d399}
& .zw-next a>:is(b,code,small){grid-column:1/-1}
& .zw-next a b{font-weight:600}
& .zw-next a code{color:#34d399;font-size:12px}
& .zw-next a small{color:#8b8b94;font-size:12px}
& .zw-footer{padding:64px;background:#010101}
& .zw-footer-top{display:grid;grid-template-columns:minmax(0,1fr) repeat(3,170px);gap:48px;padding-bottom:40px;border-bottom:1px solid #ffffff14}
& .zw-footer-top>div{display:flex;flex-direction:column;align-items:flex-start;gap:10px;font-size:14px}
& .zw-footer .zw-brand{color:#fafafa}
& .zw-footer p{max-width:340px;color:#a1a1aa;font-size:13px}
& .zw-footer h2{color:#8b8b94;font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase}
& .zw-footer-end{display:flex;align-items:center;gap:20px;padding-top:24px;color:#8b8b94;font-size:12px}
& .zw-footer-end code{margin-left:auto;font-size:11px}
}
@media(max-width:1100px){.zw{
& .zw-explorer,& .zw-next{grid-template-columns:minmax(0,1fr)}
& .zw-grid{grid-template-columns:repeat(2,1fr)}
& .zw-toolbar{flex-wrap:wrap}
& .zw-tabs{flex-basis:100%}
& .zw-footer-top{grid-template-columns:repeat(3,1fr)}
& .zw-footer-top>div:first-child{grid-column:1/-1}
}}
@media(max-width:720px){.zw{
& .zw-nav{gap:10px;height:64px;padding:0 20px}
& .zw-nav nav,& .zw-edge{display:none}
& .zw-nav .zw-button{margin-left:auto}
& .zw-hero{gap:20px;padding:36px 20px}
& .zw-lockup{gap:12px;font-size:18px}
& .zw-lockup a{width:52px;height:52px;border-radius:14px}
& .zw-lockup .zw-logo{width:30px;height:30px}
& h1{font-size:36px;line-height:1.1}
& .zw-tagline{font-size:15px;line-height:23px}
& .zw-cli{padding-left:14px}
& .zw-cli code{font-size:12px}
& .zw-hint{margin-top:-4px}
& .zw-section{gap:20px;padding:40px 20px}
& .zw-section h2,& .zw-next h2{font-size:26px}
& .zw-head>p:last-child{font-size:15px}
& .zw-diff{padding:10px}
& #zw-view-split,& #zw-view-split+label,& .zw-inspector:has(#zw-view-split:checked) .zw-pane-before{display:none}
& .zw-inspector:has(#zw-view-split:checked) #zw-view-after+label{background:#18181b;color:#fafafa}
& .zw-line{font-size:11px;line-height:24px}
& .zw-line i{width:30px;padding-right:8px}
& .zw-steps{flex-direction:column}
& .zw-steps li{flex-wrap:wrap}
& .zw-stages-card{padding:16px}
& .zw-stages{grid-template-columns:minmax(0,1fr)}
& .zw-stages label{grid-template-columns:44px 1fr;justify-items:start;gap:0 12px;padding:8px;text-align:left}
& .zw-stage-icon{grid-row:span 2}
& .zw-stages label b{align-self:end}
& .zw-stages label:not(:last-child)::after{display:none}
& .zw-details,& .zw-versions{padding:16px}
& .zw-detail dl{grid-template-columns:repeat(2,1fr)}
& .zw-grid{grid-template-columns:minmax(0,1fr)}
& .zw-grid article{min-height:0}
& .zw-next{padding:24px 20px}
& .zw-footer{padding:40px 20px}
& .zw-footer-top{grid-template-columns:repeat(2,1fr);gap:28px}
& .zw-footer-end{flex-wrap:wrap}
& .zw-footer-end code{display:none}
& .zw-footer-end a{margin-left:auto}
}}
`;
