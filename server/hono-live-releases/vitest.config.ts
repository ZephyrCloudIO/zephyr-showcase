import { cloudflareTest } from '@cloudflare/vitest-plugin';
import { defineConfig } from 'vitest/config';

// Runs the same tests of the release in both runtimes. The host tests use `node --test`,
// because Vitest replaces the module loader that the Node.js host depends on.
const include = ['test/release.test.ts'];

export default defineConfig({
  test: {
    projects: [
      { test: { name: 'node', include } },
      {
        plugins: [cloudflareTest({ miniflare: { compatibilityDate: '2026-10-01' } })],
        test: { name: 'workers', include },
      },
    ],
  },
});
