// Renders the starter page as an HTML string, for servers that have no component framework.
// The CSS and the logos are in the public folder. The page needs JavaScript only for the copy buttons.
import {
  bundlerConfigs,
  CAPABILITIES,
  CONFIG_VIEWS,
  degitCommand,
  DEPLOY_STAGES,
  FOOTER_COLUMNS,
  ICONS,
  LINKS,
  NEXT_STEPS,
  SAMPLE_VERSIONS,
  type BundlerConfig,
  type BundlerId,
  type IconName,
} from './content';

export interface StackItem {
  name: string;
  href: string;
  /** URL of the logo, for example "/nitro.svg". */
  logo: string;
}

export interface PageOptions {
  /** Stack name in the headline, for example "Hono + Nitro". */
  title: string;
  /** Path of this starter in the zephyr-showcase repository. */
  slug: string;
  /** The config tab that opens first. */
  bundler: BundlerId;
  /** One or two items for the row of logos. The page adds Zephyr last. */
  stack: StackItem[];
  tagline: string;
}

const ZEPHYR: StackItem = { name: 'Zephyr Cloud', href: LINKS.site, logo: '/zephyr.svg' };
const TYPESCRIPT = { name: 'TypeScript', logo: '/typescript.svg' };

const CONFIGS = bundlerConfigs({
  import: "import react from '@vitejs/plugin-react'",
  call: 'react()',
});

/** Call this for each request. Cloudflare Workers return 1970 for a date in module scope. */
export function renderPage({ title, slug, bundler, stack, tagline }: PageOptions): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escape(title)} | Zephyr Cloud</title>
    <link rel="stylesheet" href="/starter-page.css">
    <link rel="stylesheet" href="/static-page.css">
  </head>
  <body>
    <div class="zw">
      ${siteHeader()}
      ${hero(title, slug, stack, tagline)}
      ${configInspector(bundler)}
      ${deployPipeline()}
      ${platform()}
      ${siteFooter(slug)}
    </div>
    <script>${COPY_SCRIPT}</script>
  </body>
</html>`;
}

const COPY_SCRIPT = `
      for (const button of document.querySelectorAll('[data-copy]')) {
        const status = button.querySelector('span');
        const label = status.textContent;
        let timer;
        button.addEventListener('click', async () => {
          try {
            await navigator.clipboard.writeText(button.dataset.copy);
            status.textContent = 'Copied';
          } catch {
            status.textContent = 'Copy failed';
          }
          clearTimeout(timer);
          timer = setTimeout(() => (status.textContent = label), 2000);
        });
      }
    `;

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

const escape = (text: string) => text.replace(/[&<>"]/g, (character) => ENTITIES[character]!);

const each = <T>(items: T[], render: (item: T, index: number) => string) =>
  items.map(render).join('');

const link = (href: string, content: string, className?: string) =>
  `<a href="${href}" target="_blank" rel="noreferrer"${className ? ` class="${className}"` : ''}>${content}</a>`;

const icon = (name: IconName, size = 16) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`;

const logo = (url: string) => `<span class="zw-logo"><img src="${url}" alt=""></span>`;

const brand = () =>
  link(ZEPHYR.href, `<img class="zw-mark" src="${ZEPHYR.logo}" alt="">Zephyr Cloud`, 'zw-brand');

const copyButton = (value: string, label: string, attributes = '') =>
  `<button type="button" class="zw-button" data-copy="${escape(value)}" ${attributes}>${icon('copy')}<span aria-live="polite">${label}</span></button>`;

const radio = (name: string, value: string | number, checked: boolean) =>
  `<input type="radio" name="${name}" value="${value}"${checked ? ' checked' : ''}>`;

const sectionHeading = (eyebrow: string, title: string, text: string) => `
      <div class="zw-head">
        <p class="zw-eyebrow">${eyebrow}</p>
        <h2>${title}</h2>
        <p>${text}</p>
      </div>`;

const siteHeader = () => `
      <header class="zw-nav">
        ${brand()}
        <span class="zw-edge">Always on edge</span>
        <nav aria-label="Zephyr Cloud">
          ${link(LINKS.docs, 'Docs')}
          ${link(LINKS.dashboard, 'Dashboard')}
          ${link(LINKS.examples, 'Examples')}
        </nav>
        ${link(LINKS.dashboard, `${icon('rocket')}Deploy Free`, 'zw-button zw-primary')}
      </header>`;

const hero = (title: string, slug: string, stack: StackItem[], tagline: string) => `
      <section class="zw-hero">
        <div class="zw-lockup">
          ${[...stack, ZEPHYR]
            .map((item) =>
              link(item.href, `${logo(item.logo)}<span class="zw-sr">${item.name}</span>`)
            )
            .join('<i aria-hidden="true">+</i>')}
        </div>
        <p class="zw-slug"><code>${slug}</code> · Standalone starter</p>
        <h1>Ship ${escape(title)} to the Edge in Seconds</h1>
        <p class="zw-tagline">${escape(tagline)}</p>
        <ul class="zw-pills">
          ${each([...stack, TYPESCRIPT, ZEPHYR], (item) => `<li>${logo(item.logo)}${item.name}</li>`)}
        </ul>
        <div class="zw-cli">
          <code><b>$</b> ${degitCommand(slug)}</code>
          ${copyButton(degitCommand(slug), 'Copy')}
        </div>
        <p class="zw-hint">
          Then run <code>pnpm install &amp;&amp; pnpm build</code> and open the live Zephyr URL from your terminal.
        </p>
      </section>`;

// The page has all configs. The CSS in static-page.css shows the selected one.
function configInspector(bundler: BundlerId) {
  const configs = [
    ...CONFIGS.filter(({ id }) => id === bundler),
    ...CONFIGS.filter(({ id }) => id !== bundler),
  ];
  const withZephyr = ({ lines }: BundlerConfig) =>
    lines
      .filter((line) => !line.startsWith('-'))
      .map((line) => line.slice(1))
      .join('\n');

  return `
      <section class="zw-section">
        ${sectionHeading(
          'Integration inspector',
          '3 Lines to Edge',
          'Pick your bundler and compare the config before and after Zephyr. For most bundlers, the change is one install, one import and one function call.'
        )}
        <div class="zw-card zw-inspector">
          <div class="zw-toolbar">
            <fieldset class="zw-tabs">
              <legend>Bundler</legend>
              ${each(configs, ({ id, label }, index) => `<label>${radio('zw-bundler', id, index === 0)}${label}</label>`)}
            </fieldset>
            <fieldset class="zw-views">
              <legend>Config view</legend>
              ${each(CONFIG_VIEWS, ({ id, label }) => `<label>${radio('zw-view', id, id === 'split')}${label}</label>`)}
            </fieldset>
            ${each(configs, (config, index) => copyButton(withZephyr(config), 'Copy Config', `data-tab="${index + 1}"`))}
          </div>
          ${each(
            configs,
            (config, index) => `
          <div data-tab="${index + 1}">
            <div class="zw-diff">${configPane(config, 'before')}${configPane(config, 'after')}</div>
            <ol class="zw-steps">
              ${each(config.steps, ({ title, detail }, step) => `<li><i>${step + 1}</i><b>${title}</b><code>${escape(detail)}</code></li>`)}
            </ol>
          </div>`
          )}
        </div>
      </section>`;
}

function configPane({ file, lines }: BundlerConfig, side: 'before' | 'after') {
  const isBefore = side === 'before';
  const added = lines.filter((line) => line.startsWith('+')).length;
  const badge = isBefore
    ? '<span class="zw-badge">Before</span>'
    : `<span class="zw-badge zw-green">With Zephyr · +${added} lines</span>`;
  const shown = lines.filter((line) => !line.startsWith(isBefore ? '+' : '-'));

  return `
              <div class="zw-pane zw-pane-${side}">
                <div class="zw-pane-head">${icon('file', 14)}<code>${file}</code>${badge}</div>
                <div class="zw-code" tabindex="0" role="region" aria-label="${file}, ${isBefore ? 'before' : 'with Zephyr'}">${each(
                  shown,
                  (line, index) => {
                    const changed = !line.startsWith(' ');
                    const mark = changed ? (isBefore ? '−' : '+') : '';
                    return `<span class="zw-line${changed ? ` zw-${side}` : ''}"><i>${index + 1}</i><b>${mark}</b><code>${escape(line.slice(1)) || ' '}</code></span>`;
                  }
                )}</div>
              </div>`;
}

const deployPipeline = () => `
      <section class="zw-section">
        ${sectionHeading(
          '5-stage deploy pipeline',
          'From pnpm build to a promoted edge version',
          'Select a stage to inspect it. Then roll back to a previous version and watch the edge switch with no rebuild.'
        )}
        <div class="zw-card zw-stages-card">
          <div class="zw-card-head">
            <h3>Deploy pipeline</h3>
            <span class="zw-badge">How each build works</span>
          </div>
          <fieldset class="zw-stages">
            <legend>Pipeline stage</legend>
            ${each(
              DEPLOY_STAGES,
              (stage, index) => `
            <label>
              ${radio('zw-stage', index, index === 2)}
              <span class="zw-stage-icon">${icon(stage.icon, 20)}</span>
              <b>${index + 1}. ${escape(stage.name)}</b>
              <code>${stage.note}</code>
            </label>`
            )}
          </fieldset>
        </div>
        <div class="zw-explorer">
          ${each(
            DEPLOY_STAGES,
            (stage, index) => `
          <div class="zw-card zw-detail" data-stage="${index + 1}">
            <div class="zw-card-head">
              <i>${index + 1}</i>
              <h3>${escape(stage.name)}</h3>
              <code>stage ${index + 1} of ${DEPLOY_STAGES.length}</code>
            </div>
            <p>${stage.text}</p>
            <dl>${each(stage.facts, ({ term, value }) => `<div><dt>${term}</dt><dd>${value}</dd></div>`)}</dl>
          </div>`
          )}
          ${versionHistory()}
        </div>
      </section>`;

const versionHistory = () => `
          <div class="zw-card zw-versions">
            <div class="zw-card-head">
              ${icon('history', 18)}
              <h3>Version History</h3>
              <span class="zw-badge">Sample data</span>
            </div>
            <fieldset>
              <legend>Live version in this sample</legend>
              ${each(
                SAMPLE_VERSIONS,
                ({ version, source }, index) => `
              <label class="zw-version">
                ${radio('zw-version', version, index === 0)}
                <span><b>${version}</b><code>${source}</code></span>
                <span class="zw-live">${icon('check')}Live</span>
                <span class="zw-roll">${icon('undo', 14)}${index === 0 ? 'Restore' : 'Roll back'}</span>
              </label>`
              )}
            </fieldset>
            <p class="zw-note">
              <b>No rebuild</b>
              One click points the edge at an existing immutable version. Zephyr does not redeploy the files.
            </p>
          </div>`;

const platform = () => `
      <section class="zw-section">
        ${sectionHeading(
          'Platform discovery',
          'One plugin today. The whole platform when you need it.',
          'This starter uses one capability. These are the next four.'
        )}
        <div class="zw-grid">
          ${each(
            CAPABILITIES,
            (item) => `
          <article class="zw-card">
            <span class="zw-tile">${icon(item.icon, 20)}</span>
            <h3>${item.title}</h3>
            <p>${item.text}</p>
            <div class="zw-foot">${item.note ? `<code>${item.note}</code>` : ''}${each(item.tags ?? [], (tag) => `<span>${tag}</span>`)}</div>
          </article>`
          )}
        </div>
        <div class="zw-next">
          <div>
            <p class="zw-eyebrow">Next step</p>
            <h2>Ready to compose more than one app?</h2>
            <p>Move from a standalone starter to a federated storefront. Zephyr deploys every remote.</p>
          </div>
          ${each(NEXT_STEPS, (step) =>
            link(
              step.href,
              `<span class="zw-tile">${icon(step.icon, 18)}</span>${icon('arrow')}<b>${step.title}</b><code>${step.path}</code><small>${step.detail}</small>`
            )
          )}
        </div>
      </section>`;

const siteFooter = (slug: string) => `
      <footer class="zw-footer">
        <div class="zw-footer-top">
          <div>
            ${brand()}
            <p>The fastest way from a build to the edge. It works with the bundler you use today.</p>
          </div>
          ${each(
            FOOTER_COLUMNS,
            ({ title, links }) =>
              `<div><h2>${title}</h2>${each(links, ({ label, href }) => link(href, label))}</div>`
          )}
        </div>
        <div class="zw-footer-end">
          <span>© ${new Date().getFullYear()} Zephyr Cloud, Inc.</span>
          <code>${slug}</code>
          ${link(LINKS.status, 'System status', 'zw-badge')}
        </div>
      </footer>`;
