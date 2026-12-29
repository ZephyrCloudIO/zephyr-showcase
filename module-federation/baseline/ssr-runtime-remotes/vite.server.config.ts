import aliases from './aliases.cjs';
import { defineConfig } from 'vite';

// Fastify needs only this bundle. The browser assets are already on Zephyr.
export default defineConfig({
  resolve: { alias: aliases },
  publicDir: false,
  define: {
    __CARD_BUILD__: JSON.stringify('stable'),
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
  // Without this definition Vite also bundles the development builds of React.
  build: {
    ssr: 'server/fastify.tsx',
    outDir: 'dist-server',
    target: 'node26',
    rolldownOptions: { output: { entryFileNames: 'server.mjs' } },
  },
  ssr: { noExternal: true },
});
