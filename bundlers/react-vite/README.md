---
name: React + Vite
slug: bundlers/react-vite
description: React application with Vite bundler, deployed with Zephyr Cloud
framework: react
bundler: vite
features: []
complexity: beginner
productionUrl: https://production-vite-react-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app
---

# React + TypeScript + Vite

A React application built with Vite bundler and TypeScript, providing fast development experience with Hot Module Replacement (HMR) and modern tooling.

## Technology Stack

- **Framework**: React
- **Bundler**: Vite
- **Language**: TypeScript
- **Development**: HMR with Fast Refresh
- **Linting**: Oxlint
- **Deployment**: Zephyr Cloud (via vite-plugin-zephyr)

## Prerequisites

- Node.js 26
- pnpm (recommended) or npm

## Getting Started

1. **Install dependencies**
   ```bash
   pnpm install
   ```

2. **Start development server**
   ```bash
   pnpm dev
   ```
   
   The application will be available at `http://localhost:5173`

3. **Build for production**
   ```bash
   pnpm build
   ```

4. **Preview production build**
   ```bash
   pnpm preview
   ```

## What's Inside

- `src/App.tsx` is the entry component. Start your app here.
- `src/starter-page` is the page that you see first. Delete this folder when you do not need it.
- `vite.config.ts` calls `withZephyr()`.

## Zephyr Cloud Integration

This example is configured to deploy to Zephyr Cloud automatically when built. The `vite-plugin-zephyr` handles the deployment process seamlessly.

## Linting

Run `pnpm lint` to check the code with [Oxlint](https://oxc.rs/docs/guide/usage/linter). The rules are in `.oxlintrc.json`.
Oxlint reads TypeScript and JSX files without a separate parser or plugin.

## About Zephyr Cloud

Zephyr Cloud is a micro-frontend deployment platform that provides:
- **Auto-deployment**: Seamless deployment from your build process
- **Live preview links**: Instant preview URLs for your applications
- **SemVer versioning**: Semantic versioning for your frontend modules
- **Rollback capabilities**: Easy rollback to previous versions
- **Enterprise-scale orchestration**: Built for composable frontend systems

## Learn More

- [Vite Documentation](https://vitejs.dev/)
- [React Documentation](https://reactjs.org/)
- [TypeScript Documentation](https://www.typescriptlang.org/)
- [Zephyr Cloud Documentation](https://docs.zephyr-cloud.io)
