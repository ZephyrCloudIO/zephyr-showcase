---
name: React + Rolldown
slug: bundlers/rolldown-react
description: React application with Rolldown, a fast Rust-based bundler, deployed with Zephyr Cloud
framework: react
bundler: rolldown
features: []
complexity: beginner
productionUrl: https://production-rolldown-react-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app
---

# React + Rolldown

A React application built with Rolldown, a fast Rust-based bundler compatible with Rollup.

## Technology Stack

- **Framework**: React
- **Bundler**: Rolldown (Rust-based)
- **Language**: TypeScript
- **Package Manager**: pnpm
- **Deployment**: Zephyr Cloud

## Prerequisites

- Node.js 26
- pnpm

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
- `rolldown.config.mjs` calls `withZephyr()` and writes `index.html`. It also writes the CSS files to `main.css`, because Rolldown does not bundle CSS.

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

- [Rolldown Documentation](https://rolldown.rs/)
- [React Documentation](https://reactjs.org/)
- [Zephyr Cloud Documentation](https://docs.zephyr-cloud.io)
