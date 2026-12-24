// Copies packages/starter-page into each starter, so that each starter installs on its own.
// Run with --check to fail when a copy is out of date.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import ts from "typescript";
import { green, red } from "./utils.js";

const ROOT_PATH = join(__dirname, "../..");
const SOURCE = "packages/starter-page";
const PAGE = "zephyr-welcome.ts";
const REACT = "ZephyrWelcome.tsx";

const REACT_STARTERS = [
  "bundlers/parcel-react/src",
  "bundlers/react-rspack/src",
  "bundlers/react-vite/src",
  "bundlers/rolldown-react/src",
  "bundlers/rollup-react/src",
  "bundlers/tsdown/src",
  "frameworks/modernjs/src",
  "frameworks/rspress/src",
  "frameworks/tanstack-start/src/components",
];
const HTML_STARTERS = [
  "frameworks/angular-vite/src",
  "frameworks/astro/src",
  "frameworks/solid-vite/src",
  "frameworks/svelte-vite/src",
  "server/nitro-elysia/src",
  "server/nitro-hello-world/src",
  "server/nitro-hono/src",
  "server/ssr-html-shell/src",
  "server/ssr-release-pinning/src",
  "server/ssr-snapshot-assets/src",
];
const JAVASCRIPT_STARTERS = ["frameworks/ember-vite/app"];

const page = readFileSync(join(ROOT_PATH, SOURCE, PAGE), "utf8");
const react = readFileSync(join(ROOT_PATH, SOURCE, REACT), "utf8");
// The JavaScript copy has no type annotations. The TypeScript copies are checked instead.
const javascript = `// @ts-nocheck\n${ts.transpileModule(page, {
  compilerOptions: { target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext },
}).outputText}`;

const copies = new Map<string, string>();
for (const directory of [...REACT_STARTERS, ...HTML_STARTERS]) copies.set(join(directory, PAGE), page);
for (const directory of REACT_STARTERS) copies.set(join(directory, REACT), react);
for (const directory of JAVASCRIPT_STARTERS) copies.set(join(directory, "zephyr-welcome.js"), javascript);

const check = process.argv.includes("--check");
let stale = 0;
for (const [file, content] of copies) {
  const path = join(ROOT_PATH, file);
  if (existsSync(path) && readFileSync(path, "utf8") === content) continue;
  stale++;
  if (check) {
    console.log(`${red("STALE")} ${file}`);
  } else {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, content);
    console.log(`${green("WROTE")} ${file}`);
  }
}

if (check && stale > 0) {
  console.log("Run `pnpm -C scripts sync-starter-page`.");
  process.exit(1);
}
console.log(`${copies.size} starter page copies ${check ? "match" : "are up to date"}.`);
