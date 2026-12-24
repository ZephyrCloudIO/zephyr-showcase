// Copies packages/starter-page into each starter, so that each starter installs on its own.
// Run with --check to fail when a copy is out of date.
import { execFileSync } from "node:child_process";
import { existsSync, globSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { green, red } from "./utils.js";

const ROOT_PATH = join(__dirname, "../..");
const SOURCE = "packages/starter-page";

// The script owns every file in src/starter-page: the content, the CSS, the logos and the
// shared renderer. React starters get components. Servers with no framework get render-page.ts.
const STARTERS: {
  directory: string;
  react?: boolean;
  /** Set this when the starter has no TypeScript source files. */
  javascript?: boolean;
  /** Set this when the page has no client state. The script then adds static-page.css. */
  staticPage?: boolean;
  /** Set this when a server with no component framework renders the page as an HTML string. */
  htmlString?: boolean;
  logos: string[];
  /** Set this when the server code cannot import SVG files. The logos then go here.
      For an HTML string, the CSS also goes here. */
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
  { directory: "server/nitro-elysia/src/starter-page", htmlString: true, staticPage: true, logos: ["elysia.svg", "nitro.svg", "typescript.svg", "zephyr.svg"], publicDirectory: "server/nitro-elysia/public" },
  { directory: "server/nitro-hello-world/src/starter-page", htmlString: true, staticPage: true, logos: ["nitro.svg", "typescript.svg", "zephyr.svg"], publicDirectory: "server/nitro-hello-world/public" },
  { directory: "server/nitro-hono/src/starter-page", htmlString: true, staticPage: true, logos: ["hono.svg", "nitro.svg", "typescript.svg", "zephyr.svg"], publicDirectory: "server/nitro-hono/public" },
  { directory: "server/ssr-html-shell/src/starter-page", react: true, logos: ["react.svg", "vite.svg"], publicDirectory: "server/ssr-html-shell/public" },
  { directory: "server/ssr-release-pinning/src/starter-page", react: true, logos: ["react.svg", "vite.svg"], publicDirectory: "server/ssr-release-pinning/public" },
  { directory: "server/ssr-snapshot-assets/src/starter-page", react: true, logos: ["react.svg", "vite.svg"], publicDirectory: "server/ssr-snapshot-assets/public" },
];

const read = (file: string) => readFileSync(join(ROOT_PATH, SOURCE, file));
const copies = new Map<string, string | Buffer>();
const obsolete: string[] = [];

const outDir = mkdtempSync(join(tmpdir(), "starter-page-"));
const compilerOptions = ["--ignoreConfig", "--noCheck", "--target", "esnext", "--module", "esnext", "--outDir", outDir];
execFileSync("tsrs", [...compilerOptions, join(ROOT_PATH, SOURCE, "content.ts")], { stdio: "inherit" });
const contentJavaScript = readFileSync(join(outDir, "content.js"));
rmSync(outDir, { recursive: true });
const components = globSync("*.tsx", { cwd: join(ROOT_PATH, SOURCE) });
for (const { directory, react, javascript, staticPage, htmlString, logos, publicDirectory } of STARTERS) {
  for (const logo of logos) copies.set(join(publicDirectory ?? join(directory, "logos"), logo), read(`logos/${logo}`));
  for (const file of ["starter-page.css", ...(staticPage ? ["static-page.css"] : [])]) {
    copies.set(join(htmlString && publicDirectory ? publicDirectory : directory, file), read(file));
  }
  if (javascript) copies.set(join(directory, "content.js"), contentJavaScript);
  else copies.set(join(directory, "content.ts"), read("content.ts"));
  const renderers = react ? components : htmlString ? ["render-page.ts"] : [];
  for (const file of renderers) copies.set(join(directory, file), read(file));
  for (const entry of globSync("**/*", { cwd: join(ROOT_PATH, directory), withFileTypes: true })) {
    const file = join(entry.parentPath, entry.name).slice(ROOT_PATH.length + 1);
    if (entry.isFile() && !copies.has(file)) obsolete.push(file);
  }
}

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
