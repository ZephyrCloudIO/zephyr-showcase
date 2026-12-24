import { createFileRoute } from '@tanstack/react-router'
import type { BundlerConfig } from '../starter-page/content'
import reactLogo from '../starter-page/logos/react.svg'
import tanstackLogo from '../starter-page/logos/tanstack.svg'
import { StarterPage } from '../starter-page/StarterPage'
import starterPageCss from '../starter-page/starter-page.css?url'

export const Route = createFileRoute('/')({
  head: () => ({ links: [{ rel: 'stylesheet', href: starterPageCss }] }),
  component: Home,
})

const TANSTACK_START: BundlerConfig = {
  id: 'tanstack',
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
    { title: 'Install', detail: 'pnpm add -D vite-plugin-tanstack-start-zephyr' },
    { title: 'Import', detail: 'withZephyrTanstackStart' },
    { title: 'Call', detail: 'it last in plugins' },
  ],
}

function Home() {
  return (
    <StarterPage
      title="TanStack Start"
      slug="frameworks/tanstack-start"
      bundler={TANSTACK_START}
      stack={[
        { name: 'React 19', href: 'https://react.dev', logo: <img src={reactLogo} alt="" /> },
        {
          name: 'TanStack Start',
          href: 'https://tanstack.com/start',
          logo: <img src={tanstackLogo} alt="" />,
        },
      ]}
    />
  )
}
