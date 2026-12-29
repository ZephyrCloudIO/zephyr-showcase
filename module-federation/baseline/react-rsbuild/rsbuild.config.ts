import aliases from './aliases.cjs';
import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { withZephyr } from 'zephyr-rsbuild-plugin';

export default defineConfig({
  resolve: { alias: aliases },
  html: { title: 'NEVER LOCALHOST · Zephyr Store' },
  dev: { lazyCompilation: false },
  plugins: [pluginReact(), withZephyr()],
});
