import aliases from './aliases.cjs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { withZephyr } from 'vite-plugin-zephyr';

export default defineConfig({
  resolve: { alias: aliases },
  plugins: [react(), withZephyr()],
  build: { target: 'chrome89', outDir: 'dist/vite' },
});
