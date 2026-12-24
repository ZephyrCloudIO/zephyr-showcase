import { pluginSteps, type BundlerConfig } from './starter-page/content';
import { StarterPage } from './starter-page/StarterPage';
import './starter-page/starter-page.css';

const RSPRESS: BundlerConfig = {
  id: 'rspress',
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
  steps: pluginSteps('zephyr-rspress-plugin', 'withZephyr() in plugins'),
};

export function Home() {
  return (
    <StarterPage
      title="Rspress"
      slug="frameworks/rspress"
      bundler={RSPRESS}
      header={false}
      stack={[
        {
          name: 'Rspress',
          href: 'https://rspress.rs',
          logo: <img src="/rspress-icon.png" alt="" />,
        },
      ]}
    />
  );
}
