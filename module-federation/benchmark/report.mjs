import assert from 'node:assert/strict';
import { examples, modes } from './matrix.mjs';

export function stats(values) {
  assert(values.length && values.every(Number.isFinite));
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return {
    median: (sorted[middle] + sorted[sorted.length - 1 - middle]) / 2,
    min: sorted[0],
    max: sorted.at(-1),
  };
}

export function summarize(runs) {
  const first = runs[0];
  if (typeof first === 'number') return stats(runs);
  return Object.fromEntries(
    Object.keys(first).map(key => [key, summarize(runs.map(run => run[key]))])
  );
}

export function gap(bytes, baseline) {
  assert(baseline > 0 && bytes > 0);
  const delta = bytes - baseline;
  const sign = delta > 0 ? '+' : '';
  return `${sign}${(delta / 1024).toFixed(1)} KiB (${sign}${((100 * delta) / baseline).toFixed(1)}%)`;
}

export function table(results, publicOnly = false) {
  const rows = [
    '| Storefront | Monolith | Classic federation | Reverse tree shaking | Gap in KiB and % |',
    '|---|---:|---:|---:|---:|',
  ];
  for (const [name, bundlers] of Object.entries(examples)) {
    for (const bundler of bundlers) {
      const label =
        '[' + name + '](' + name + '/)' + (bundlers.length > 1 ? ' (' + bundler + ')' : '');
      const pair = format =>
        ['initial', 'checkout']
          .map(stage => {
            const bytes = mode => results[name][mode][stage].js.brotli.median;
            return format(bytes);
          })
          .join(' / ');
      const kib = mode => pair(bytes => (bytes(mode) / 1024).toFixed(1));
      const composed = publicOnly ? '—' : kib('composed');
      const delta = publicOnly ? '—' : pair(bytes => gap(bytes('composed'), bytes(bundler)));
      rows.push(`| ${label} | ${kib(bundler)} | ${kib('classic')} | ${composed} | ${delta} |`);
    }
  }
  return rows.join('\n');
}

export function rotation(name, round, publicOnly) {
  const order = modes(name, publicOnly);
  const offset = round % order.length;
  return [...order.slice(offset), ...order.slice(0, offset)];
}

// Equality with 0.5% fails. Compute the last allowed byte before rounding.
export function remainingBytes(native, linked) {
  assert(Number.isSafeInteger(native) && native > 0);
  assert(Number.isSafeInteger(linked) && linked > 0);
  return Math.max(0, linked - native - Math.floor((native - 1) / 200));
}
