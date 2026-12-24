---
name: Parcel + React
slug: bundlers/parcel-react
description: React application with Parcel bundler, deployed with Zephyr Cloud
framework: react
bundler: parcel
features: []
complexity: beginner
productionUrl: https://production-parcel-react-zephyr-showcase-zephyrcloudio-ze.zephyrcloud.app
---

# Parcel + React

A React application built with Parcel bundler, showcasing modern frontend development with fast build times and zero configuration.

## Technology Stack

- **Framework**: React
- **Bundler**: Parcel
- **Language**: TypeScript
- **Deployment**: Zephyr Cloud (via parcel-reporter-zephyr)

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
   
   The application will be available at `http://localhost:1234`

3. **Build for production**
   ```bash
   pnpm build
   ```

## What's Inside

- `src/App.tsx` is the entry component. Start your app here.
- `src/starter-page` is the page that you see first. Delete this folder when you do not need it.
- `.parcelrc` adds `parcel-reporter-zephyr`.

## Known Issue

A fresh standalone install can fail to build with `Undefined dialect json specified`.

- **Cause**: Parcel uses `@mischnic/json-sourcemap` 0.1.1, which passes an undeclared `json` dialect. `@lezer/lr` 1.4.14 rejects it.
- **Affected versions**: Parcel 2.16.4 has the same dependency, so a Parcel update does not fix the build.
- **Status**: The fix is open in [mischnic/json-sourcemap#3](https://github.com/mischnic/json-sourcemap/pull/3). See also [parcel-bundler/parcel#10422](https://github.com/parcel-bundler/parcel/issues/10422).

## Zephyr Cloud Integration

This example is configured to deploy to Zephyr Cloud automatically when built. The `parcel-reporter-zephyr` plugin handles the deployment process.

## About Zephyr Cloud

Zephyr Cloud is a micro-frontend deployment platform that provides:
- **Auto-deployment**: Seamless deployment from your build process
- **Live preview links**: Instant preview URLs for your applications
- **SemVer versioning**: Semantic versioning for your frontend modules
- **Rollback capabilities**: Easy rollback to previous versions
- **Enterprise-scale orchestration**: Built for composable frontend systems

## Learn More

- [Parcel Documentation](https://parceljs.org/)
- [React Documentation](https://reactjs.org/)
- [Zephyr Cloud Documentation](https://docs.zephyr-cloud.io)