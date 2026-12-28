import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { withZephyr } from 'zephyr-rsbuild-plugin';

export default defineConfig({
  html: { title: 'NEVER LOCALHOST · Zephyr Store' },
  dev: { lazyCompilation: false },
  plugins: [pluginReact(), withZephyr()],
});
