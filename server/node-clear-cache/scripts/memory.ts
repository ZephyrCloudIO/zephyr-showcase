/** Loads 100 releases of about 1 MB from a local server, with and without clearCache(). It deploys nothing. */
import { canClearCache, Releases } from '../server/releases.ts';
import { collectGarbage } from '../test/gc.ts';
import { startOrigin } from '../test/origin.ts';

const COUNT = 100;

if (!canClearCache) console.log(`Node.js ${process.version} does not have module.clearCache().`);

for (const clear of canClearCache ? [true, false] : [false]) {
  const origin = await startOrigin();
  const releases = new Releases({ url: origin.url, allowedHosts: ['127.0.0.1'], clear });
  await collectGarbage();
  const before = process.memoryUsage().heapUsed;
  for (let id = 1; id <= COUNT; id++) {
    origin.publish(String(id), {
      'index.mjs': `import { data } from './data.mjs'; export const render = async () => data.length;`,
      'data.mjs': `export const data = Array.from({ length: 130_000 }, (_, i) => i + ${id}.5);`,
    });
    await releases.refresh();
  }
  await collectGarbage();
  const grownMB = (process.memoryUsage().heapUsed - before) / 1e6;
  console.log(`${clear ? 'With   ' : 'Without'} clearCache(): the heap grew by ${grownMB.toFixed(0)} MB after ${COUNT} releases`);
  origin.close();
}
