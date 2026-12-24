import { createRequire } from "node:module";
import { defineConfig, searchForWorkspaceRoot } from "vite";
import { nitro } from "nitro/vite";

// The dev server reads Nitro and its dependencies through Vite, which blocks files outside this
// folder. A monorepo can install them in a node_modules folder further up, so allow that folder.
const nitroPath = createRequire(import.meta.url).resolve("nitro/vite");
const installFolder = nitroPath.slice(0, nitroPath.indexOf("node_modules") + "node_modules".length);

export default defineConfig({
  plugins: [nitro()],
  server: { fs: { allow: [searchForWorkspaceRoot(import.meta.dirname), installFolder] } },
});
