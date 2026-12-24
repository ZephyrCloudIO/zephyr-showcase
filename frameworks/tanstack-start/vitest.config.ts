import { defineConfig } from 'vitest/config'
import { withZephyrTanstackStart } from 'vite-plugin-tanstack-start-zephyr'

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [withZephyrTanstackStart()],
  test: { environment: 'node' },
})
