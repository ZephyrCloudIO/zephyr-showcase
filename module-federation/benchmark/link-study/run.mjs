// Run with installed baseline dependencies. This is never evidence for the live merge gate.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { prepare } from './inputs.mjs';
import { emit } from './emit.mjs';
import { measure } from './measure.mjs';
import { examples } from '../matrix.mjs';

const commit = 'ad0f310ad5a4f1770d09acac6088dceb93ee3fea';
const revision = '6377520c7dbd0f36f2b697ed47b5d15714b8badf';
const root = process.cwd(),
  tap = process.env.WITH_TAP_DIR;
assert(tap, 'Set WITH_TAP_DIR to the measured With TAP checkout');
assert.equal(process.env.NODE_ENV, 'production');
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
assert.equal(git(tap, 'rev-parse', 'HEAD'), revision);
assert.equal(git(tap, 'diff', 'HEAD', '--', 'packages/zephyr-edge-packer'), '');
assert.equal(git(root, 'rev-parse', 'HEAD'), commit);
assert.equal(git(root, 'diff', 'HEAD', '--', 'module-federation/baseline'), '');
const control = join(import.meta.dirname, '../results', commit, revision.slice(0, 9));
const json = (f) => JSON.parse(readFileSync(f));
const { pins, browser: version, results } = json(join(control, 'results.json'));
const { parity, failures } = json(join(control, 'parity.json'));
assert.deepEqual(failures, []);
assert.equal(pins.commit, commit);
const { transformSync, version: esbuild } = createRequire(
  join(tap, 'packages/zephyr-edge-packer/package.json'),
)('esbuild');
const { buildEdgeArtifacts } = await import(
  pathToFileURL(join(tap, 'packages/zephyr-edge-packer/src/index.ts'))
);
const { chromium } = createRequire(new URL('../../../scripts/package.json', import.meta.url))(
  '@playwright/test',
);
const base = join(root, 'module-federation/baseline');
const vite = createRequire(join(base, 'react-vite-rspack-webpack/package.json')).resolve('vite');
const { rolldown, VERSION: rolldownVersion } = await import(
  pathToFileURL(createRequire(vite).resolve('rolldown'))
);
const dir = resolve(
  process.argv.slice(2).find((arg) => !arg.startsWith('--')) ?? 'test-results/link-study',
);
mkdirSync(dir, { recursive: true });
const stages = process.argv.includes('--stages') ? ['esbuild', 'minified', 'grouped'] : ['grouped'];
const report = {
  commit,
  revision,
  browser: version,
  node: process.version,
  diagnostic: true,
  esbuild,
  rolldown: rolldownVersion,
  examples: {},
};
// esbuild includes relative dependency paths in its intermediate output.
// Keep these paths stable even if the report is written outside this checkout.
const work = join(root, 'test-results/link-study');
mkdirSync(work, { recursive: true });
const browser = await chromium.launch();
const temp = mkdtempSync(join(work, 'inputs-'));
try {
  assert.equal(browser.version(), version);
  for (const name of Object.keys(examples).filter((n) => n.startsWith('react-'))) {
    const mode = examples[name][0];
    const entry = { rsbuild: './src/index.tsx', vite: './src/main.tsx', webpack: './src/index.js' }[
      mode
    ];
    const linked = join(temp, name);
    const inputs = prepare(root, pins, name, linked, transformSync);
    const row = (report.examples[name] = { mode, inputs, comparison: {} });
    for (const stage of stages) {
      const samples = stage === 'grouped' ? row : (row[stage] = {});
      for (const [variant, cwd] of Object.entries({ native: join(base, name), linked })) {
        const out = join(dir, name, stage, variant);
        mkdirSync(out, { recursive: true });
        const files = await emit({
          cwd,
          mode,
          entry,
          buildEdgeArtifacts,
          transformSync,
          stage,
          rolldown,
          exposes: variant === 'linked' ? inputs.exposes : undefined,
        });
        samples[variant] = await measure({
          files,
          browser,
          variant,
          reference: parity[name][mode],
          mode,
          out,
          remotes: pins.examples[name].classic.remotes,
        });
      }
      console.log(name, stage, samples.native.checkout.brotli, samples.linked.checkout.brotli);
    }
    for (const stage of ['initial', 'checkout']) {
      const native = results[name][mode][stage].js.brotli.median;
      const live = results[name].composed[stage].js.brotli.median;
      const candidate = row.linked[stage].brotli,
        matched = row.native[stage].brotli;
      row.comparison[stage] = {
        native,
        live,
        matched,
        candidate,
        underNativeBudget: candidate * 200 < native * 201,
        underMatchedBudget: candidate * 200 < matched * 201,
      };
      console.log(name, stage, row.comparison[stage]);
    }
  }
  assert.equal(Object.keys(report.examples).length, 3);
  writeFileSync(join(dir, 'study.json'), JSON.stringify(report, null, 2) + '\n');
  for (const row of Object.values(report.examples))
    for (const stage of Object.values(row.comparison))
      assert(
        stage.underNativeBudget && stage.underMatchedBudget,
        'Missed the strict 0.5% size budget',
      );
} finally {
  await browser.close();
  rmSync(temp, { recursive: true, force: true });
}
