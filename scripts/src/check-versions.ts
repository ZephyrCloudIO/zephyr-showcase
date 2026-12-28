import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import yaml from "js-yaml";
import { green, red } from "./utils.js";

// Checks the version policy in CONTRIBUTING.md.
const ROOT_PATH = join(__dirname, "../..");

// React Native sets the versions of its tools, so each of these examples only has to agree with itself.
const OWN_VERSIONS = ["frameworks/react-native-metro", "frameworks/react-native-repack"];

// "example dependency": the reason that it needs its own range.
const EXCEPTIONS: Record<string, string> = {
  "module-federation/baseline/angular-vite @babel/core":
    "@angular/compiler-cli depends on one exact Babel version",
  "module-federation/angular-vite @babel/core":
    "@angular/compiler-cli depends on one exact Babel version",
  "frameworks/tanstack-start @tanstack/react-router":
    "@tanstack/react-start depends on one exact router version",
};

const SECTIONS = ["dependencies", "devDependencies", "optionalDependencies"];

const errors: string[] = [];
// "scope dependency major" -> range -> manifests
const ranges = new Map<string, Map<string, string[]>>();
const usedExceptions = new Set<string>();

const manifests = execFileSync("git", ["ls-files", "package.json", "*/package.json"], {
  cwd: ROOT_PATH,
  encoding: "utf-8",
}).trim().split("\n").filter((file) => existsSync(join(ROOT_PATH, file)));

// Git ignores the lockfile that pnpm writes in a starter, so this set has only the committed ones.
const lockfiles = new Set(
  execFileSync("git", ["ls-files", "pnpm-lock.yaml", "*/pnpm-lock.yaml"], { cwd: ROOT_PATH, encoding: "utf-8" })
    .trim().split("\n"),
);

const readManifest = (file: string) => JSON.parse(readFileSync(join(ROOT_PATH, file), "utf-8"));

// Baselines have one extra directory between the category and the app.
const exampleOf = (file: string): string => file.split("/").slice(0, -1).slice(0, file.startsWith("module-federation/baseline/") ? 3 : 2).join("/");

const { packageManager } = readManifest("package.json");

const packageNames = new Map<string, Set<string>>();
for (const file of manifests) {
  const example = exampleOf(file);
  if (!packageNames.has(example)) packageNames.set(example, new Set());
  packageNames.get(example)!.add(readManifest(file).name);
}

function readCatalog(example: string, name: string): Record<string, string> {
  const path = join(ROOT_PATH, example, "pnpm-workspace.yaml");
  if (!example || !existsSync(path)) return {};
  const workspace = yaml.load(readFileSync(path, "utf-8")) as any;
  const catalog = name ? workspace?.catalogs?.[name] : workspace?.catalog ?? workspace?.catalogs?.default;
  return catalog ?? {};
}

for (const file of manifests) {
  const example = exampleOf(file);
  const manifest = readManifest(file);

  // A committed lockfile needs one exact pnpm version. Other packages work with the newest pnpm.
  const expected = lockfiles.has(file.replace(/package\.json$/, "pnpm-lock.yaml")) ? packageManager : undefined;
  if (manifest.packageManager !== expected) {
    errors.push(`${file}: ${expected ? `set "packageManager" to "${expected}"` : 'remove "packageManager"'}`);
  }
  if (manifest.pnpm) errors.push(`${file}: pnpm ignores the "pnpm" field. Move it to pnpm-workspace.yaml`);

  for (const section of SECTIONS) {
    for (const [name, spec] of Object.entries<string>(manifest[section] ?? {})) {
      if (spec.startsWith("workspace:")) {
        if (!packageNames.get(example)!.has(name)) {
          errors.push(`${file}: ${name} is not in ${example}, so "${spec}" fails after degit`);
        }
        continue;
      }

      let range = spec;
      if (spec.startsWith("catalog:")) {
        range = readCatalog(example, spec.slice("catalog:".length))[name];
        if (!range) {
          errors.push(`${file}: ${name} uses "${spec}", but ${example}/pnpm-workspace.yaml has no entry for it`);
          continue;
        }
      }

      // npm:package@range installs a different package, so compare that package.
      const alias = range.match(/^npm:(.+)@([^@]+)$/);
      const target = alias ? alias[1] : name;
      const version = (alias ? alias[2] : range).match(/^[\^~]?(\d+)(?:\.(\d+))?(?:\.\d+)?(?:-[\w.-]+)?$/);
      if (!version) {
        errors.push(`${file}: ${name} uses "${spec}". Use a version range such as ^1.2.3`);
        continue;
      }

      const exception = `${example} ${target}`;
      if (EXCEPTIONS[exception]) {
        usedExceptions.add(exception);
        continue;
      }

      // Before 1.0.0, a minor release can break the API. Treat it as a major version.
      const major = version[1] === "0" ? `0.${version[2] ?? 0}` : version[1];
      const scope = OWN_VERSIONS.includes(example) ? example : "all examples";
      const key = `${target} ${major}.x (${scope})`;
      if (!ranges.has(key)) ranges.set(key, new Map());
      const files = ranges.get(key)!;
      const normalized = alias ? alias[2] : range;
      files.set(normalized, [...(files.get(normalized) ?? []), file]);
    }
  }
}

for (const [key, byRange] of [...ranges].sort(([a], [b]) => a.localeCompare(b))) {
  if (byRange.size < 2) continue;
  const lines = [...byRange].map(([range, files]) => `    ${range}: ${[...new Set(files)].join(", ")}`);
  errors.push(`${key} has ${byRange.size} ranges:\n${lines.join("\n")}`);
}

for (const exception of Object.keys(EXCEPTIONS)) {
  if (!usedExceptions.has(exception)) errors.push(`Remove the unused exception "${exception}"`);
}

for (const message of errors) console.log(`${red("ERROR")} ${message}`);
console.log(`\n${errors.length ? red("FAIL") : green("PASS")} — ${manifests.length} manifests, ${errors.length} error(s)`);
process.exit(errors.length ? 1 : 0);
