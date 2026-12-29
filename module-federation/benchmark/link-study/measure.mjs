import { createServer } from 'node:http';
import { once } from 'node:events';
import assert from 'node:assert/strict';
import { join, extname } from 'node:path';
import { ready, shop, inspect, capture } from '../journeys/storefront.mjs';
import { observe } from '../metrics.mjs';
export async function measure({ files, browser, variant, reference, mode, out, remotes }) {
  const server = createServer((req, res) => {
    const key = req.url.split('?')[0];
    if (key === '/favicon.ico') return res.writeHead(204).end();
    if (!files.has(key)) {
      return res.writeHead(404).end();
    }
    res.writeHead(200, {
      'Content-Type':
        {
          '.css': 'text/css',
          '.js': 'application/javascript',
          '.webp': 'image/webp',
          '.svg': 'image/svg+xml',
          '.woff2': 'font/woff2',
        }[extname(key)] ?? 'text/html',
    });
    res.end(files.get(key));
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const page = await browser.newPage({
    viewport: { width: 1440, height: 960 },
    serviceWorkers: 'block',
  });

  try {
    const sample = await observe(page);
    await page.goto('http://127.0.0.1:' + server.address().port);
    await ready(page);
    const initial = await sample(),
      a = await capture(page, join(out, 'initial.png'));
    await shop(page);
    const checkout = await sample(),
      b = await capture(page, join(out, 'checkout.png'));
    await inspect(page);
    if (variant === 'linked') {
      await page.getByText('Inspect Config').click();
      const config = JSON.parse(await page.locator('dialog pre').innerText({ timeout: 5000 }));
      assert.equal(Object.keys(config.remotes).length, remotes.length);
      if (mode !== 'vite')
        assert.deepEqual(
          Object.values(config.remotes)
            .map((r) => r.entry)
            .sort(),
          remotes.map((r) => r.url + '/remoteEntry.js').sort(),
        );
    }
    const inspector = await sample();
    const observed = new Set(inspector.urls.map((u) => new URL(u).origin));
    assert.deepEqual([...observed], ['http://127.0.0.1:' + server.address().port]);

    const jsText = (s) =>
      s.urls
        .filter((u) => u.endsWith('.js'))
        .map((u) => Buffer.from(files.get(new URL(u).pathname)).toString())
        .join('\n');
    assert(!jsText(initial).includes('Product only'));
    assert(jsText(checkout).includes('Product only'));
    if (variant === 'linked') assert(inspector.js.requests > checkout.js.requests);
    if (mode === 'rsbuild')
      assert(inspector.js.requests - checkout.js.requests >= (variant === 'linked' ? 2 : 1));

    const proof = { initial: a, checkout: b };
    for (const stage of ['initial', 'checkout']) assert.deepEqual(proof[stage], reference[stage]);
    const paths = (sample) =>
      sample.urls.filter((u) => u.endsWith('.js')).map((u) => new URL(u).pathname);
    return {
      proof,
      initialCSS: initial.css,
      checkoutCSS: checkout.css,
      initial: initial.js,
      checkout: checkout.js,
      inspectorExtra: inspector.js.brotli - checkout.js.brotli,
      initialFiles: paths(initial),
      checkoutFiles: paths(checkout),
      inspectorFiles: paths(inspector),
    };
  } finally {
    await page.close();
    server.close();
  }
}
