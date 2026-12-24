# Contributing to Zephyr Examples

## Adding a New Example

### 1. Decide where it goes

| Your example is... | Category |
|---------------------|----------|
| Zephyr + bundler setup (no MF) | `bundlers/` |
| Uses Module Federation | `module-federation/` |
| Non-React framework (Angular, Solid, etc.) or React Native | `frameworks/` |
| Server-side / edge | `server/` |
| Build system integration (Nx, Turborepo) | `build-systems/` |

### 2. Naming rules

- **Format:** `{framework}-{bundler}` (e.g., `react-vite`, `angular-rspack`)
- **kebab-case only** — no camelCase, no underscores
- **No category prefix** — the folder provides context
  (`module-federation/react-rspack` not `module-federation/mf-react-rspack`)

### 3. Required files

Every example MUST have:

| File | Purpose |
|------|---------|
| `README.md` | YAML front matter + docs (see template below) |
| `package.json` | Standard scripts: `dev`, `build` and `typecheck` at minimum |
| `.gitignore` | At minimum: `node_modules`, the build output (such as `dist`), `.env`. An `npx degit` copy does not get the root `.gitignore` |
| Zephyr config | `zephyr.config.ts` or bundler plugin setup |

### 4. README front matter (required)

```yaml
---
name: Human-Readable Name
slug: category/directory-name    # must match actual path
description: One line, max 140 chars
framework: react                  # see allowed values below
bundler: vite                     # see allowed values below
features: [module-federation]     # optional, see allowed values
complexity: beginner              # beginner | intermediate | advanced
productionUrl: https://production-….zephyrcloud.app   # add after the first deployment, see section 10
---
```

**Allowed values:**
- `framework`: react, angular, solid, svelte, ember, astro, tanstack, nitro, node, hono, qwik, vue
- `bundler`: vite, webpack, rspack, rsbuild, rollup, rolldown, metro, repack, turbopack, parcel, tsdown, nitro
- `features`: module-federation, ssr, ssg, edge, monorepo, typescript

### 5. README body structure

```markdown
# {name}

> One-line description (same as front matter `description`).

## Tech Stack
- Bullet list of key technologies

## Quick Start
\```bash
npx degit ZephyrCloudIO/zephyr-showcase/{slug} my-app
cd my-app
pnpm install
pnpm dev
\```

## What's Inside
Brief architecture explanation. What Zephyr does here.

## Deploy
\```bash
pnpm build    # Builds and deploys to Zephyr Cloud
\```

## Learn More
- [Zephyr Cloud Docs](https://docs.zephyr-cloud.io)
```

### 6. Code standards

- TypeScript preferred over JavaScript
- Check types with `tsrs`, the Rust port of the TypeScript 7 compiler. Use the `typescript` package only when a tool imports it.
  Examples are Angular, `svelte-check`, `astro check`, `ember-tsc`, `typescript-eslint` and `@rollup/plugin-typescript`.
- Use the Zephyr bundler plugin for your bundler
- Keep examples minimal — demonstrate one concept clearly
- No custom CSS frameworks — vanilla CSS or Tailwind only
- Follow the version policy in the next section

### 7. Dependency versions

Examples use the same version range for the same tool. CI runs `pnpm -C scripts check-versions` to find differences.

- **One range for each major version.** All examples on Vite 8 use the same Vite 8 range. An example can stay on an older major version.
  Before 1.0.0, a minor version counts as a major version.
- **Use a caret range**, such as `^19.3.1`. Use `~` or an exact version only when the tool needs it.
  Angular, for example, needs the same version for all its packages.
- **Do not use `latest`** or another npm tag. Pin the major version of Zephyr plugins, such as `^1.11.1`.
- **Keep each example standalone.** Do not use the `catalog:` or `workspace:` protocol in a single-package example.
  An example with its own `pnpm-workspace.yaml` can use them for its own packages and catalog.
- **React Native examples** follow their React Native release. Each one only has to agree with itself.

The check ignores `peerDependencies`. If a tool needs a different range, add it to `EXCEPTIONS` in `scripts/src/check-versions.ts` with a reason.

**pnpm 12.** Each `package.json` next to a committed `pnpm-lock.yaml` pins the same exact pnpm version in `packageManager`.
Starters do not have this field, because a new user gets the newest pnpm. `check-versions` checks both rules.

- pnpm stops an install when a dependency has an install script that nobody reviewed.
  Add the dependency to `allowBuilds` in `pnpm-workspace.yaml`: `true` runs the script and `false` blocks it.
- Add this file to a starter only when it needs `allowBuilds`. `npx degit` does not copy the file from the repository root.
  Update the root file also.
- Put pnpm settings in `pnpm-workspace.yaml`. pnpm ignores the `pnpm` field in `package.json`.
- A starter with `pnpm-workspace.yaml` is its own workspace. When you run pnpm in that folder, pnpm installs the starter alone and writes a `pnpm-lock.yaml`.
  Git ignores that lockfile. To use the root install, run `pnpm --filter ./bundlers/parcel-react <script>` at the root.

Renovate groups updates by stack in `renovate.json`. When you change a range manually, change it in all examples on that major version.
Then run `pnpm install` at the root and in each changed example that has its own `pnpm-lock.yaml`.

`pnpm -C scripts upgrade-plugins` writes one exact Zephyr version for a deployment test. Do not commit that change.

### 8. Starter page

The web starters show one shared page. The source is `packages/starter-page`.
Each starter holds its own copy, so that it installs without this repository.

| Source | What it holds |
|--------|---------------|
| `content.ts` | Text, links, config samples and icon paths. It has no markup |
| `starter-page.css` | All styles |
| `static-page.css` | Extra styles for a page with no client state, for example Astro |
| `logos/` | One SVG file per tool |
| `*.tsx` | The React components, which all React starters share |
| `render-page.ts` | The HTML string renderer for servers with no component framework, for example Nitro |

Each starter builds the page from its own framework's components:

- The copies are in `src/starter-page`. Do not edit or add files there. Change the source, then run `pnpm -C scripts sync-starter-page`
- Import the CSS and the logos in the starter, not in the shared React components. Bundlers load these files in different ways
- If the server code cannot import SVG files, set `publicDirectory`. The script then copies the logos there, as in `server/ssr-html-shell`
- Put components for other frameworks in the starter itself, for example `frameworks/angular-vite/src/app`
- Do not insert the page as an HTML string when the starter has a component framework
- Add a new starter to `STARTERS` in `scripts/src/sync-starter-page.ts`
- CI fails when a copy does not match the source, or when `src/starter-page` has a file that is not in the source

### 9. Automated checks

- `Check examples` runs on each PR. It calls `pnpm typecheck` in every example.
  `typecheck` must use the correct tool for the stack, for example `astro check` or `ngc`
- `Check standalone installs` runs each day. It copies each example out of the repository,
  installs it with fresh versions, checks types and builds it
- The standalone check runs with the pnpm version of this repository and with the newest pnpm.
  It sets `pnpm_config_pm_on_fail: ignore`, so that pnpm does not switch to the `packageManager` version
- The standalone check uses no secrets. Zephyr stays enabled but cannot sign in, so nothing deploys
- Add an example that cannot build without a deployment to the `if` of the `Build` step in
  `.github/workflows/check-standalone.yml`

### 10. Set up the Zephyr app

A maintainer does these steps after the first deployment of a new example from `main`.

**Make each app public.**

A new Zephyr app is private, also in our public `zephyrcloudio/zephyr-showcase` project.
The public resolver returns 404 for a private app, so other people cannot use its environments and tags.

Set each app of the example in `zephyrcloudio/zephyr-showcase` to public.
An example with Module Federation has one app for the host and one for each remote.

**Create the production environment.** A version URL changes with each build, but an environment URL does not.
Do this only for the app that visitors open, such as the host. React Native examples have no web page, so skip them.

1. Create an environment with the name `production` and the type Production.
2. Make it follow the `web_latest_…` tag. This tag selects the newest CI build of `main`.
3. Assign the current version of that tag. Without a version, the URL returns 404 until the next deployment.
4. Copy the environment URL from Zephyr to `productionUrl` in the README front matter. Do not construct it, because Zephyr shortens long names.
5. Run `pnpm -C scripts generate-templates` and `pnpm -C scripts generate-readme`.

The name of the `web_latest_…` tag contains the owner of the CI token. If the owner changes, select the new tag in each environment.

### 11. What NOT to do

- Create a new top-level category without discussion
- Add examples that don't integrate with Zephyr Cloud
- Use non-standard script names (`start` instead of `dev`)
- Include `.env` files with real tokens
- Add examples that duplicate existing ones without clear differentiation
- Skip README front matter — CI will reject your PR
- Manually edit `templates.json` or root `README.md` — both are auto-generated

### 12. PR checklist

- [ ] Example is in the correct category folder
- [ ] Directory name follows `{framework}-{bundler}` convention
- [ ] `README.md` has valid YAML front matter with all required fields
- [ ] `slug` in front matter matches actual directory path
- [ ] `pnpm install && pnpm dev` works locally
- [ ] `pnpm typecheck` succeeds
- [ ] `pnpm build` succeeds
- [ ] Each new app in `zephyrcloudio/zephyr-showcase` is public
- [ ] `productionUrl` is set, or a maintainer adds it after the first deployment
- [ ] `pnpm -C scripts check-versions` passes
- [ ] No secrets or tokens in committed files
- [ ] CI passes (lint, build, README validation)
