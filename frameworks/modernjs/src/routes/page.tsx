import { pluginSteps, type BundlerConfig } from '../starter-page/content';
import modernjsLogo from '../starter-page/logos/modernjs.svg';
import reactLogo from '../starter-page/logos/react.svg';
import { StarterPage } from '../starter-page/StarterPage';
import '../starter-page/starter-page.css';

const MODERNJS: BundlerConfig = {
  id: 'modernjs',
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
  steps: pluginSteps('zephyr-modernjs-plugin', 'withZephyr() in plugins'),
};

export default function Index() {
  return (
    <StarterPage
      title="Modern.js"
      slug="frameworks/modernjs"
      bundler={MODERNJS}
      stack={[
        {
          name: 'React 19',
          href: 'https://react.dev',
          logo: <img src={reactLogo} alt="" />,
        },
        {
          name: 'Modern.js',
          href: 'https://modernjs.dev',
          logo: <img src={modernjsLogo} alt="" />,
        },
      ]}
    />
  );
}
