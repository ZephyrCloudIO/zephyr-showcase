import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    // The client build writes the real record. The tests must run without a deployment.
    alias: [
      {
        find: './zephyr-deployment.json',
        replacement: fileURLToPath(new URL('./test/deployment.json', import.meta.url)),
      },
    ],
  },
  test: { include: ['test/*.test.ts'], unstubGlobals: true, restoreMocks: true },
});
