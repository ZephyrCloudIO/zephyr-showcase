import { useEffect, useState } from 'react';
import type { RenderInfo } from './render-info';
import { pluginSteps, type BundlerConfig } from './starter-page/content';
import { SectionHeading } from './starter-page/SectionHeading';
import { StarterPage } from './starter-page/StarterPage';

const VITE: BundlerConfig = {
  id: 'vite',
  label: 'Vite',
  file: 'vite.config.ts',
  lines: [
    " import { defineConfig } from 'vite'",
    " import react from '@vitejs/plugin-react'",
    "+import { withZephyr } from 'vite-plugin-zephyr'",
    ' ',
    ' export default defineConfig({',
    '-  plugins: [react()],',
    "+  plugins: [react(), withZephyr({ snapshotType: 'csr' })],",
    ' })',
  ],
  steps: pluginSteps('vite-plugin-zephyr', 'withZephyr() in plugins'),
};

// The logos are in `public`, because the server code must not import SVG files.
const STACK = [
  { name: 'React 19', href: 'https://react.dev', logo: <img src="/react.svg" alt="" /> },
  { name: 'Vite', href: 'https://vite.dev', logo: <img src="/vite.svg" alt="" /> },
];

export function App({ info }: { info: RenderInfo | null }) {
  return (
    <main>
      <StarterPage
        title="React SSR"
        slug="server/ssr-snapshot-assets"
        bundler={VITE}
        stack={STACK}
        headline="Stream HTML. Load the Live Snapshot."
        tagline="Your server renders the HTML. Zephyr stores each client build as an immutable version and serves its assets from the edge."
      >
        <RenderDetails info={info} />
      </StarterPage>
    </main>
  );
}

function RenderDetails({ info }: { info: RenderInfo | null }) {
  const [count, setCount] = useState(0);
  const [hydrated, setHydrated] = useState(false);

  // Effects never run on the server, so this flips only once React owns the page.
  useEffect(() => setHydrated(true), []);

  return (
    <section className="zw-section">
      <SectionHeading
        eyebrow="This render"
        title="Zephyr SSR Snapshot Assets"
        text="Your server streams the whole document. It learns which hashed files to load by asking the Zephyr edge about the live snapshot."
      />
      <dl className="zw-card render-info">
        <dt>Rendered by</dt>
        <dd>{info ? info.runtime : 'Browser only (no server render)'}</dd>
        <dt>Assets served from</dt>
        <dd>{info ? info.zephyrOrigin : 'This origin'}</dd>
        <dt>Snapshot</dt>
        <dd>{info ? info.snapshotId : 'n/a'}</dd>
        <dt>Rendered at</dt>
        <dd>{info ? info.renderedAt : 'n/a'}</dd>
        <dt>Hydrated</dt>
        <dd>{hydrated ? 'yes' : 'not yet'}</dd>
        <dt>State</dt>
        <dd>
          <button
            type="button"
            className="zw-button"
            onClick={() => setCount((value) => value + 1)}
          >
            Clicked {count} times
          </button>
        </dd>
      </dl>
    </section>
  );
}
