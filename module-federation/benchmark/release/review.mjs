// Recompute the gate and medians from the captured samples before publishing.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { examples, modes, router } from '../matrix.mjs';
import { validateMatrix } from '../proof.mjs';
import { summarize } from '../report.mjs';

const folder = process.argv[2];
const read = name => JSON.parse(readFileSync(join(folder, name + '.json')));
const report = read('results');
const proof = read('parity');
const pins = read('previews');
const { commit, browser, raw, results } = report;
assert.equal(report.publicOnly, false);
assert.equal(proof.browser, browser);
assert.equal(proof.commit, commit);
assert.deepEqual(proof.failures, []);
assert.deepEqual(proof.pins, pins);
assert.deepEqual(report.pins, pins);
validateMatrix(pins, commit);
let visits = 0,
  checks = 0,
  routes = 0,
  overBudget = 0;
const timing = [],
  gaps = [];
const ms = stat => [stat.median, stat.min, stat.max].map(Math.round).join(' / ');
const number = n => n.toLocaleString('en-US');
for (const [name, baselines] of Object.entries(examples)) {
  const variants = modes(name);
  assert(pins.examples[name].composed.release);
  const evidence = proof.parity[name];
  for (const mode of variants) {
    const row = evidence[mode];
    const runs = raw[name][mode];
    assert.equal(runs.length, variants.length * 2);
    assert.deepEqual(
      runs.map(r => r.round),
      Array.from({ length: runs.length }, (_, i) => i)
    );
    for (const run of runs)
      assert.equal(run.delivery, mode === 'composed' ? 'RELEASE-LINKED' : row.delivery);
    if (mode === 'composed') assert.equal(row.delivery, 'RELEASE-LINKED');
    if (name === router) {
      assert.equal(Object.keys(row.routes).length, 4);
      routes += 4;
    }
    for (const stage of ['initial', 'checkout'])
      assert.deepEqual(row[stage], evidence[baselines[0]][stage]);
    const stats = summarize(runs.map(r => r.metrics));
    assert.deepEqual(stats, results[name][mode]);
    const { initial: i, checkout: c } = stats;
    visits += runs.length;
    checks++;
    timing.push([
      name,
      mode,
      number(i.js.brotli.median) + ' / ' + number(c.js.brotli.median),
      i.js.requests.median + ' / ' + c.js.requests.median,
      i.requests.median + ' / ' + c.requests.median,
      ms(i.readyMs),
      ms(i.lcpMs),
      ms(c.checkoutMs),
      number(row.inspector.extraJsBrotli),
    ]);
  }
  for (const mode of baselines) {
    const values = [];
    for (const stage of ['initial', 'checkout']) {
      const native = results[name][mode][stage].js.brotli.median;
      const linked = results[name].composed[stage].js.brotli.median;
      const delta = linked - native;
      if (200 * delta >= native) overBudget++;
      const sign = delta > 0 ? '+' : '';
      values.push(
        number(native),
        number(linked),
        sign + number(delta) + ' (' + sign + ((100 * delta) / native).toFixed(3) + '%)'
      );
    }
    gaps.push([name, mode, ...values]);
  }
}
assert.equal(visits, 158);
assert.equal(checks, 23);
assert.equal(routes, 12);
function section(labels, rows) {
  console.log('| ' + labels.join(' | ') + ' |');
  console.log(
    '|---|---|' +
      labels
        .slice(2)
        .map(() => '---:|')
        .join('')
  );
  for (const row of rows) console.log('| ' + row.join(' | ') + ' |');
}
console.log('## Verified results\n');
console.log(
  checks +
    ' variants passed parity. Chromium made ' +
    routes +
    ' direct route visits and ' +
    visits +
    ' timed visits. ' +
    overBudget +
    ' of ' +
    2 * gaps.length +
    ' comparisons exceeded or equaled the 0.5% overhead limit.\n'
);
console.log(
  'The gap is linked JavaScript minus native JavaScript. Negative values mean the linked release was smaller. All sizes are median Brotli bytes.\n'
);
section(
  [
    'Storefront',
    'Native build',
    'Native initial',
    'Linked initial',
    'Initial gap',
    'Native checkout',
    'Linked checkout',
    'Checkout gap',
  ],
  gaps
);
console.log('\n## Requests and timings\n');
console.log(
  'Pairs show initial and cumulative checkout values. Times show median / minimum / maximum in milliseconds. Inspector bytes are additional JavaScript after checkout.\n'
);
section(
  [
    'Storefront',
    'Mode',
    'JS bytes',
    'JS requests',
    'All requests',
    'Ready',
    'LCP',
    'Checkout click to confirmation',
    'Inspector bytes',
  ],
  timing
);
