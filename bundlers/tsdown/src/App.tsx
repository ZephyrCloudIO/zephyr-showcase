import { pluginSteps, type BundlerConfig } from './starter-page/content'
import reactLogo from './starter-page/logos/react.svg'
import tsdownLogo from './starter-page/logos/tsdown.svg'
import { StarterPage } from './starter-page/StarterPage'
import './starter-page/starter-page.css'

const TSDOWN: BundlerConfig = {
  id: 'tsdown',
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
  steps: pluginSteps('zephyr-rolldown-plugin', 'withZephyr() in plugins'),
}

export function App() {
  return (
    <StarterPage
      title="React + tsdown"
      slug="bundlers/tsdown"
      bundler={TSDOWN}
      stack={[
        { name: 'React 19', href: 'https://react.dev', logo: <img src={reactLogo} alt="" /> },
        { name: 'tsdown', href: 'https://tsdown.dev', logo: <img src={tsdownLogo} alt="" /> },
      ]}
    />
  )
}
