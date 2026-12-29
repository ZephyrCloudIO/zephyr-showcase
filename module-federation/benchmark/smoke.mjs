// Local functional checks only. The deployed benchmark never uses this server.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join, resolve, sep } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { observe } from './metrics.mjs';
import { examples, mixed, router, ssr } from './matrix.mjs';
import { capture, inspect, ready, routes, shop } from './journeys/storefront.mjs';

const { chromium } = createRequire(new URL('../../scripts/package.json', import.meta.url))(
  '@playwright/test'
);
const mime = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

async function listen(handler) {
  const server = createServer(handler);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return server;
}

// A later request can have headers before Chromium reports its encoded size.
async function verifyLateTransfer(browser) {
  const server = await listen(async (req, res) => {
    if (req.url === '/') {
      res.setHeader('Content-Type', 'text/html');
      res.end('<h1>Transfer check</h1><script src="/initial.js"></script>');
    } else if (req.url === '/initial.js') {
      res.setHeader('Content-Type', 'application/javascript');
      res.end('window.ready = true');
    } else {
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.write('start');
      await delay(400);
      res.end('finish');
    }
  });
  const page = await browser.newPage();
  try {
    const sample = await observe(page);
    await page.goto('http://127.0.0.1:' + server.address().port);
    const before = await sample();
    await page.evaluate(async () => {
      await fetch('/late');
    });
    const after = await sample();
    assert.equal(after.requests, before.requests + 1);
    assert(after.transfer > before.transfer);
    assert.deepEqual(after.js, before.js);
    console.log('PASS late transfer');
  } finally {
    await page.close();
    server.close();
  }
}

async function verify(browser, name, bundler) {
  const cwd = resolve(
    process.env.BASELINE_ROOT ?? resolve(import.meta.dirname, '../baseline'),
    name
  );
  const dist = join(
    cwd,
    'dist',
    name === mixed ? bundler : name === 'angular-rspack' ? 'browser' : ''
  );
  const server = await listen(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const ext = extname(url.pathname) || '.html';
    const path = resolve(dist, ext === '.html' ? 'index.html' : '.' + url.pathname);
    try {
      assert(path.startsWith(dist + sep));
      const body = await readFile(path);
      res.writeHead(200, {
        'content-type': mime[ext] ?? 'application/octet-stream',
        'access-control-allow-origin': '*',
      });
      res.end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  const origin = 'http://127.0.0.1:' + server.address().port;
  let target = origin;
  let child;
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => {
    if (/remoteEntry|mf-manifest/.test(r.url())) errors.push(r.url());
  });
  page.setDefaultTimeout(8000);
  try {
    if (name === ssr) {
      const socket = await listen();
      const port = socket.address().port;
      socket.close();
      child = spawn(process.execPath, ['dist-server/server.mjs'], {
        cwd,
        stdio: 'inherit',
        env: { PORT: String(port), CLIENT_ORIGIN: origin },
      });
      target = 'http://127.0.0.1:' + port;
      for (let i = 0; i < 60 && child.exitCode === null; i++) {
        if (await fetch(target).catch(() => null)) break;
        await delay(100);
      }
    }
    const sample = await observe(page);
    const response = await page.goto(target);
    if (name === ssr) assert.match(await response.text(), /data-build="stable"/);
    await ready(page);
    const initial = await sample();
    const initialView = await capture(page);
    await shop(page);
    const checkout = await sample();
    assert(checkout.js.brotli >= initial.js.brotli);
    const parity = { initialView, checkout: await capture(page) };
    await inspect(page);
    if (name === router)
      for (const [path, check] of Object.entries(routes)) {
        const direct = await browser.newPage();
        try {
          await direct.goto(target + path);
          await check(direct);
        } finally {
          await direct.close();
        }
      }
    assert.deepEqual(errors, []);
    console.log('PASS', name, bundler);
    return parity;
  } catch (error) {
    console.error(name, bundler, errors, error.message);
    process.exitCode = 1;
  } finally {
    await page.close();
    child?.kill();
    server.close();
  }
}

const browser = await chromium.launch();
try {
  await verifyLateTransfer(browser);
  for (const name of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(examples)) {
    let reference;
    for (const bundler of examples[name]) {
      const result = await verify(browser, name, bundler);
      if (reference && result) assert.deepEqual(result, reference, name + ' ' + bundler);
      reference ??= result;
    }
  }
} finally {
  await browser.close();
}
