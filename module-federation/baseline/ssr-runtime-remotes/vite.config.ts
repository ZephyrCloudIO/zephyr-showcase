import aliases from './aliases.cjs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { withZephyr } from 'vite-plugin-zephyr';

const storefront = createRequire(import.meta.url).resolve(
  'zephyr-examples-storefront/package.json'
);

export default defineConfig({
  resolve: { alias: aliases },
  publicDir: join(dirname(storefront), 'dist/public'),
  plugins: [react(), withZephyr({ snapshotType: 'csr' })],
  define: { __CARD_BUILD__: JSON.stringify('stable') },
});
