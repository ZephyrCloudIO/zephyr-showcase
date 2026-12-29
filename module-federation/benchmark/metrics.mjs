import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';

// Compress the decoded body of each response separately, including lazy chunks.
export function sizes(bodies) {
  const totals = { requests: 0, raw: 0, gzip: 0, brotli: 0 };
  for (const body of bodies) {
    assert(body?.length, 'Missing response body');
    totals.requests++;
    totals.raw += body.length;
    totals.gzip += gzipSync(body, { level: 6 }).length;
    totals.brotli += brotliCompressSync(body, {
      params: { [constants.BROTLI_PARAM_QUALITY]: 4 },
    }).length;
  }
  return totals;
}

export function verifyLinkedResponse(linked, address, body) {
  const url = new URL(address);
  assert.equal(url.origin, linked.client);
  const expected = linked.release.files[url.pathname.slice(1)];
  assert.equal(
    createHash('sha256').update(body).digest('hex'),
    expected,
    'Unexpected linked response ' + url.pathname
  );
}

export async function observe(page, linked) {
  const client = await page.context().newCDPSession(page);
  await client.send('Network.enable');
  await client.send('Performance.enable');
  const entries = new Map();
  const errors = [];
  const pending = new Map();
  client.on('Network.requestWillBeSent', ({ requestId, request }) => {
    if (request.url.startsWith('http')) pending.set(requestId, request.url);
  });
  client.on('Network.loadingFailed', ({ requestId, errorText }) => {
    if (pending.has(requestId)) errors.push(pending.get(requestId) + ' ' + errorText);
    pending.delete(requestId);
  });
  page.on('pageerror', error => errors.push(error.message));
  page.on('requestfailed', request => errors.push(request.url()));
  await page.addInitScript(() => {
    new PerformanceObserver(list => {
      window.benchmarkLCP = list.getEntries().at(-1).startTime;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
  });
  client.on('Network.responseReceived', ({ requestId, response, type }) => {
    if (!response.url.startsWith('http')) return;
    if (response.status >= 400) errors.push(response.url);
    const kind =
      type === 'Script' || /javascript/.test(response.mimeType)
        ? 'js'
        : type === 'Stylesheet' || response.mimeType === 'text/css'
          ? 'css'
          : 'other';
    entries.set(requestId, { kind, url: response.url });
  });
  client.on('Network.loadingFinished', ({ requestId, encodedDataLength }) => {
    pending.delete(requestId);
    const entry = entries.get(requestId);
    if (entry) entry.transfer = encodedDataLength;
  });
  return async function sample() {
    await page.waitForLoadState('networkidle');
    // The document can already be idle when checkout starts new requests.
    // Keep collecting CDP events until all transfers have a final byte count.
    const deadline = performance.now() + 15000;
    while (pending.size && !errors.length) {
      assert(
        performance.now() < deadline,
        'Unfinished response ' + [...pending.values()].join(', ')
      );
      await delay(10);
    }
    assert.deepEqual(errors, [], 'Page or network failure: ' + errors.join(', '));
    const entriesAtCutoff = [...entries];
    const { metrics } = await client.send('Performance.getMetrics');
    const jsMs = metrics.find(m => m.name === 'ScriptDuration').value * 1000;
    const lcpMs = await page.evaluate(() => window.benchmarkLCP);
    assert(Number.isFinite(lcpMs), 'No LCP observation');
    const bodies = { js: [], css: [] };
    let transfer = 0;
    for (const [requestId, entry] of entriesAtCutoff) {
      assert(Number.isFinite(entry.transfer), 'Unfinished response ' + entry.url);
      transfer += entry.transfer;
      if (entry.kind === 'other') continue;
      if (!entry.body) {
        const { body, base64Encoded } = await client.send('Network.getResponseBody', { requestId });
        entry.body = Buffer.from(body, base64Encoded ? 'base64' : 'utf8');
        if (linked) verifyLinkedResponse(linked, entry.url, entry.body);
      }
      bodies[entry.kind].push(entry.body);
    }
    assert(bodies.js.length, 'No JavaScript responses');
    return {
      requests: entriesAtCutoff.length,
      transfer,
      jsMs,
      lcpMs,
      js: sizes(bodies.js),
      css: sizes(bodies.css),
      urls: entriesAtCutoff.map(([, entry]) => entry.url),
    };
  };
}
