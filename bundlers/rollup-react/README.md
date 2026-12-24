---
name: React + Rollup
slug: bundlers/rollup-react
description: React application with Rollup bundler and TypeScript, deployed with Zephyr Cloud
framework: react
bundler: rollup
features: []
complexity: beginner
productionUrl: https://production-rollup-react-ts-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app
---

# React + Rollup + TypeScript

A React application built with Rollup bundler and TypeScript, showcasing efficient bundling and tree-shaking capabilities.

## Technology Stack

- **Framework**: React
- **Bundler**: Rollup
- **Language**: TypeScript
- **Deployment**: Zephyr Cloud

## Prerequisites

- Node.js 26
- pnpm (recommended) or npm

## Getting Started

1. **Install dependencies**
   ```bash
   pnpm install
   ```

2. **Build again after each change**
   ```bash
   pnpm dev
   ```

   This is a watch build. It does not start a server. Each rebuild deploys a new version to Zephyr Cloud and prints its URL.

3. **Build for production**
   ```bash
   pnpm build
   ```

## What's Inside

- `src/App.tsx` is the entry component. Start your app here.
- `src/starter-page` is the page that you see first. Delete this folder when you do not need it.
- `rollup.config.mjs` calls `withZephyr()`. It also turns each SVG file into a React component.

## Zephyr Cloud Integration

This example is configured to deploy to Zephyr Cloud automatically when built. After running the build command, your application will be deployed and a preview URL will be provided.

## About Zephyr Cloud

Zephyr Cloud is a micro-frontend deployment platform that provides:
- **Auto-deployment**: Seamless deployment from your build process
- **Live preview links**: Instant preview URLs for your applications
- **SemVer versioning**: Semantic versioning for your frontend modules
- **Rollback capabilities**: Easy rollback to previous versions
- **Enterprise-scale orchestration**: Built for composable frontend systems

## Learn More

- [Rollup Documentation](https://rollupjs.org/)
- [React Documentation](https://reactjs.org/)
- [Zephyr Cloud Documentation](https://docs.zephyr-cloud.io)
