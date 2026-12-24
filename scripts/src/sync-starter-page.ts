// Copies packages/starter-page into each starter, so that each starter installs on its own.
// Run with --check to fail when a copy is out of date.
import { existsSync, globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import ts from "typescript";
import { green, red } from "./utils.js";

const ROOT_PATH = join(__dirname, "../..");
const SOURCE = "packages/starter-page";

// These starters build the page from their own components. The script owns every file in
// src/starter-page: the content, the CSS, the logos and, for React, the components.
const COMPONENT_STARTERS: {
  directory: string;
  react?: boolean;
  /** Set this when the starter has no TypeScript source files. */
  javascript?: boolean;
  /** Set this when the page has no client state. The script then adds static-page.css. */
  staticPage?: boolean;
  logos: string[];
  /** Set this when the server code cannot import SVG files. The logos then go here. */
  publicDirectory?: string;
}[] = [
  { directory: "bundlers/parcel-react/src/starter-page", react: true, logos: ["parcel.png", "react.svg"] },
  { directory: "bundlers/react-rspack/src/starter-page", react: true, logos: ["react.svg", "rspack.svg"] },
  { directory: "bundlers/react-vite/src/starter-page", react: true, logos: ["react.svg", "vite.svg"] },
  { directory: "bundlers/rolldown-react/src/starter-page", react: true, logos: ["react.svg", "rolldown.svg"] },
  { directory: "bundlers/rollup-react/src/starter-page", react: true, logos: ["react.svg", "rollup.svg"] },
  { directory: "bundlers/tsdown/src/starter-page", react: true, logos: ["react.svg", "tsdown.svg"] },
  { directory: "frameworks/modernjs/src/starter-page", react: true, logos: ["modernjs.svg", "react.svg"] },
  { directory: "frameworks/rspress/src/starter-page", react: true, logos: [] },
  { directory: "frameworks/tanstack-start/src/starter-page", react: true, logos: ["react.svg", "tanstack.svg"] },
  {
    directory: "frameworks/angular-vite/src/starter-page",
    logos: ["angular.svg", "typescript.svg", "vite.svg", "zephyr.svg"],
  },
  { directory: "frameworks/astro/src/starter-page", staticPage: true, logos: ["astro.svg", "typescript.svg", "zephyr.svg"] },
  { directory: "frameworks/ember-vite/app/starter-page", javascript: true, logos: ["ember.svg", "vite.svg", "zephyr.svg"] },
  { directory: "frameworks/solid-vite/src/starter-page", logos: ["solid.svg", "typescript.svg", "vite.svg", "zephyr.svg"] },
  { directory: "frameworks/svelte-vite/src/starter-page", logos: ["svelte.svg", "typescript.svg", "vite.svg", "zephyr.svg"] },
  { directory: "server/ssr-html-shell/src/starter-page", react: true, logos: ["react.svg", "vite.svg"], publicDirectory: "server/ssr-html-shell/public" },
  { directory: "server/ssr-release-pinning/src/starter-page", react: true, logos: ["react.svg", "vite.svg"], publicDirectory: "server/ssr-release-pinning/public" },
  { directory: "server/ssr-snapshot-assets/src/starter-page", react: true, logos: ["react.svg", "vite.svg"], publicDirectory: "server/ssr-snapshot-assets/public" },
];

// These starters still insert the HTML string from zephyr-welcome.ts.
const PAGE = "zephyr-welcome.ts";
const HTML_STARTERS = [
  "server/nitro-elysia/src",
  "server/nitro-hello-world/src",
  "server/nitro-hono/src",
];

const read = (file: string) => readFileSync(join(ROOT_PATH, SOURCE, file));
const copies = new Map<string, string | Buffer>();
const obsolete: string[] = [];

const contentJavaScript = ts.transpileModule(read("content.ts").toString(), {
  compilerOptions: { target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext },
}).outputText;
const components = globSync("*.tsx", { cwd: join(ROOT_PATH, SOURCE) });
for (const { directory, react, javascript, staticPage, logos, publicDirectory } of COMPONENT_STARTERS) {
  for (const logo of logos) copies.set(join(publicDirectory ?? join(directory, "logos"), logo), read(`logos/${logo}`));
  if (javascript) copies.set(join(directory, "content.js"), contentJavaScript);
  const files = [
    "starter-page.css",
    ...(javascript ? [] : ["content.ts"]),
    ...(staticPage ? ["static-page.css"] : []),
    ...(react ? components : []),
  ];
  for (const file of files) copies.set(join(directory, file), read(file));
  for (const entry of globSync("**/*", { cwd: join(ROOT_PATH, directory), withFileTypes: true })) {
    const file = join(entry.parentPath, entry.name).slice(ROOT_PATH.length + 1);
    if (entry.isFile() && !copies.has(file)) obsolete.push(file);
  }
}

const page = read(PAGE).toString();
for (const directory of HTML_STARTERS) copies.set(join(directory, PAGE), page);

const check = process.argv.includes("--check");
let stale = 0;
for (const [file, content] of copies) {
  const path = join(ROOT_PATH, file);
  if (existsSync(path) && readFileSync(path).equals(Buffer.from(content))) continue;
  stale++;
  if (check) {
    console.log(`${red("STALE")} ${file}`);
  } else {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, content);
    console.log(`${green("WROTE")} ${file}`);
  }
}
for (const file of obsolete) {
  stale++;
  if (check) {
    console.log(`${red("NOT IN SOURCE")} ${file}`);
  } else {
    rmSync(join(ROOT_PATH, file));
    console.log(`${green("REMOVED")} ${file}`);
  }
}

if (check && stale > 0) {
  console.log("Run `pnpm -C scripts sync-starter-page`.");
  process.exit(1);
}
console.log(`${copies.size} starter page copies ${check ? "match" : "are up to date"}.`);
