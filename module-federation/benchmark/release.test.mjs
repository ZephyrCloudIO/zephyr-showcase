import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { adapterRevision, verifyHeaders } from './adapters/with-tap.mjs';
import { verifyLinkedResponse } from './metrics.mjs';
import { examples, modes, router, ssr } from './matrix.mjs';
import { readMetadata, validateMatrix } from './proof.mjs';
import { preview } from './release/worker.mjs';

const hash = value => createHash('sha256').update(value).digest('hex');
const commit = 'f'.repeat(40);
function matrix() {
  let id = 100;
  const build = () => ({
    commit,
    version: String(++id),
    snapshot: 'snap-' + id,
    uid: 'app-' + id,
    url: 'https://site-' + id + '.example.org',
    client: 'https://client-' + id + '-pin.example.org',
  });
  const index = { commit, examples: {} };
  for (const name of Object.keys(examples)) {
    const row = Object.fromEntries(modes(name).map(mode => [mode, build()]));
    const { classic, composed } = row;
    classic.remotes = Array.from({ length: name === 'react-rsbuild' ? 6 : 5 }, build);
    const release = {
      schema: 1,
      compiler: 'esbuild@0.28.2+rolldown@1.5.1',
      selections: [classic, ...classic.remotes].map(({ uid, snapshot }) => ({
        appUid: uid,
        snapshot,
        sha256: hash(uid),
      })),
      files: { 'main.js': hash('script'), 'main.css': hash('style') },
    };
    Object.assign(composed, {
      adapterRevision,
      buildId: composed.version,
      workerVersion: 'decafbad-0000-0000-0000-000000000000',
      url: 'https://decafbad-' + name + '.workers.dev',
      hostSnapshot: classic.snapshot,
      remoteSnapshots: classic.remotes.map(r => r.snapshot).sort(),
      manifestHash: hash(JSON.stringify(release)),
      release,
    });
    index.examples[name] = row;
  }
  return index;
}
test('linked deployments bind every selection, compiler, manifest and preview version', () => {
  validateMatrix(matrix(), commit);
  for (const mutate of [
    p => delete p.release,
    p => (p.workerVersion = 'bad'),
    p => (p.buildId = '999'),
    p => (p.release.files['main.js'] = hash('other')),
    p => {
      p.release.selections[1].snapshot = 'other';
      p.manifestHash = hash(JSON.stringify(p.release));
    },
    p => {
      p.release.compiler = 'different';
      p.manifestHash = hash(JSON.stringify(p.release));
    },
  ]) {
    const index = matrix();
    mutate(index.examples[router].composed);
    assert.throws(() => validateMatrix(index, commit));
  }
});
test('require the selected Worker, client and every JS and CSS body', () => {
  const pin = matrix().examples[router].composed;
  const headers = {
    'x-zephyr-edge-shake': 'RELEASE-LINKED',
    'x-zephyr-linker-revision': adapterRevision,
    'x-zephyr-client': pin.client,
    'x-zephyr-manifest-hash': pin.manifestHash,
  };
  assert.equal(verifyHeaders('composed', headers, pin), 'RELEASE-LINKED');
  for (const key in headers)
    assert.throws(() => verifyHeaders('composed', { ...headers, [key]: 'HIT' }, pin));
  for (const [key, value] of [
    ['main.js', 'script'],
    ['main.css', 'style'],
  ]) {
    verifyLinkedResponse(pin, pin.client + '/' + key, Buffer.from(value));
    assert.throws(() => verifyLinkedResponse(pin, pin.client + '/' + key, Buffer.from('modified')));
    assert.throws(() => verifyLinkedResponse(pin, pin.url + '/' + key, Buffer.from(value)));
  }
  assert.throws(() => verifyLinkedResponse(pin, pin.client + '/extra.js', Buffer.from('script')));
});
test('the router returns the pinned inspector as data and only serves known paths', async () => {
  const worker = preview({
    routes: ['/checkout'],
    files: ['main.js'],
    client: 'https://client.example.org',
    html: '<script src="/main.js"></script>',
    inspector: '{"test":true}',
  });
  const get = path => worker.fetch(new Request('https://host.example.org' + path));
  assert.equal(await (await get('/mf-manifest.json')).text(), '{"test":true}');
  assert.equal((await get('/remoteEntry.js')).status, 404);
  assert.equal(
    (await get('/main.js')).headers.get('location'),
    'https://client.example.org/main.js'
  );
  assert.equal(
    await (await get('/checkout')).text(),
    '<script src="https://client.example.org/main.js"></script>'
  );
});
test('SSR refuses a different product version even if the markup is stable', async () => {
  const worker = preview(
    {
      files: [],
      origin: 'https://host.example.org',
      product: 'https://product.example.org',
      html: '<div id="root"></div>',
    },
    () =>
      new Response('<div id="root" data-build="stable"></div><script></script>', {
        headers: {
          'x-zephyr-cohort': 'stable',
          'x-zephyr-origin': 'https://host.example.org',
          'x-zephyr-remote-origin': 'https://other.example.org',
        },
      })
  );
  assert.equal((await worker.fetch(new Request('https://host.example.org/'))).status, 503);
});

test('retry only connection failures before a metadata response', async () => {
  let attempts = 0;
  const timeout = new TypeError('fetch failed', { cause: { code: 'UND_ERR_CONNECT_TIMEOUT' } });
  const request = async () => {
    if (++attempts === 1) throw timeout;
    return new Response('missing', { status: 404 });
  };
  assert.equal((await readMetadata('https://example.org', request)).status, 404);
  assert.equal(attempts, 2);
  attempts = 0;
  await assert.rejects(
    readMetadata('https://example.org', async () => {
      attempts++;
      throw timeout;
    }),
    timeout
  );
  assert.equal(attempts, 3);
  await assert.rejects(
    readMetadata('https://example.org', async () => {
      attempts++;
      throw Error('redirect');
    }),
    /redirect/
  );
  assert.equal(attempts, 4);
});

test('a custom container can expose a nested name from an unrelated source file', async () => {
  const { sourceBindings } = await import('./release/storefront.mjs');
  const identity = { appUid: 'public-feed', mfName: 'stations', packSha256: hash('factory') };
  const graph = {
    ...identity,
    exposes: { './weather/today': { moduleId: './virtual.js', exportName: '*' } },
  };
  const record = { ...identity, exposes: { './weather/today': './src/cards/summary' } };
  const path = 'city-a/src/cards/summary.tsx';
  const sources = { [path]: 'export default 1' };
  assert.equal(sourceBindings(record, graph, 'city-a', sources)('weather/today'), path);
  assert.throws(
    () => sourceBindings({ ...record, packSha256: hash('other') }, graph, 'city-a', sources),
    /Stale/
  );
  assert.throws(() => sourceBindings({ ...record, exposes: {} }, graph, 'city-a', sources));
  assert.throws(() => sourceBindings(record, graph, 'city-a', {})('weather/today'), /Expected one/);
});
test('preview routes come from the supplied journey', async () => {
  const worker = preview({ routes: ['/instruments'], files: [], html: 'ok' });
  const request = path => worker.fetch(new Request('https://host.example.org' + path));
  assert.equal(await (await request('/instruments?unit=kelvin')).text(), 'ok');
  assert.equal((await request('/products')).status, 404);
});

test('the preview adapter captures private expose paths outside the client build', async t => {
  const { mkdtempSync, readFileSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const { configure } = await import('./adapters/build.mjs');
  const dir = mkdtempSync(join(tmpdir(), 'preview-inputs-'));
  const file = join(dir, 'private', 'map.json');
  const previous = process.env.BENCHMARK_RELEASE_INPUTS;
  t.after(() => {
    if (previous === undefined) delete process.env.BENCHMARK_RELEASE_INPUTS;
    else process.env.BENCHMARK_RELEASE_INPUTS = previous;
    rmSync(dir, { recursive: true, force: true });
  });
  process.env.BENCHMARK_RELEASE_INPUTS = file;
  const fake = 'data:text/javascript,export const capture=options=>options';
  const config = await configure(
    {},
    [],
    fake,
    'capture',
    'vite',
    'unlisted-app',
    false,
    'instruments'
  );
  const record = {
    appUid: 'instruments',
    mfName: 'thermometer',
    packSha256: hash('test'),
    exposes: { './reading': './src/panel.ts' },
  };
  await config.plugins[0].onReleaseInputs(record);
  assert.deepEqual(JSON.parse(readFileSync(file, 'utf8')), record);
});

test('a host can select its own client entry and global styles', async () => {
  const { clientEntry } = await import('./release/storefront.mjs');
  const entry = 'lab/ui/screen.ts';
  const styles = ['theme/base.css', 'theme/colors.css'];
  const sources = Object.fromEntries([entry, ...styles].map(file => [file, '']));
  const wrapper = clientEntry(sources, 'lab/', { entry, styles });
  assert.equal(
    sources[wrapper],
    'import "./theme/base.css";import "./theme/colors.css";import "./lab/ui/screen.ts";'
  );
  assert.throws(
    () => clientEntry(sources, 'lab/', { entry: 'missing.js' }),
    /Missing client input/
  );
});

test('the native control excludes server dependencies and rejects runtime or version drift', async () => {
  const { nativePackages } = await import('./release/native.mjs');
  const deps = { library: '^1', server: '2' };
  const shared = { library: '^1' };
  assert.deepEqual(
    nativePackages(deps, shared, () => '1.1'),
    ['library']
  );
  assert.throws(() => nativePackages(deps, shared, (_, side) => side), /Dependency drift/);
  const mf = { '@module-federation/runtime': '1' };
  assert.throws(() => nativePackages(mf, mf, () => '1'), /Federation dependency/);
});

test('hydration groups preserve aliases and container failure boundaries', async () => {
  const { hydrationGroups } = await import('./release/storefront.mjs');
  const links = { '@scope/x': 'a', tools: 'b', other: 'c' };
  const rows = [
    { name: 'a', modules: ['panel', 'detail/view'] },
    { name: 'b', modules: ['map', 'list'] },
    { name: 'c', modules: ['single'] },
  ];
  assert.deepEqual(hydrationGroups(links, rows), [
    ['@scope/x/panel', '@scope/x/detail/view'],
    ['tools/map', 'tools/list'],
  ]);
  assert.throws(() => hydrationGroups({ ...links, extra: 'a' }, rows), /one hydration alias/);
  assert.throws(() => hydrationGroups({}, rows), /one hydration alias/);
});

test('the strict overhead limit rejects equality before rounding percentages', async () => {
  const { remainingBytes } = await import('./report.mjs');
  assert.equal(remainingBytes(80000, 80400), 1);
  assert.equal(remainingBytes(80000, 80399), 0);
  assert.equal(remainingBytes(80001, 80401), 0);
  assert.equal(remainingBytes(80001, 80402), 1);
  assert.equal(remainingBytes(80000, 79999), 0);
});

test('every native alias resolves to a local feature without federation dependencies', async () => {
  const { createRequire } = await import('node:module');
  const { realpathSync } = await import('node:fs');
  const { join, sep } = await import('node:path');
  for (const name of Object.keys(examples)) {
    const base = join(import.meta.dirname, '..', 'baseline', name);
    const local = createRequire(join(base, 'package.json'));
    const { dependencies, devDependencies } = local('./package.json');
    for (const pkg of Object.keys({ ...dependencies, ...devDependencies })) {
      assert(!pkg.startsWith('@module-federation/'), name + ' depends on ' + pkg);
    }
    const { paths } = local('./paths.json').compilerOptions;
    const aliases = local('./aliases.cjs');
    assert(Object.keys(aliases).length > 0, name);
    assert.deepEqual(Object.keys(aliases).sort(), Object.keys(paths).sort());
    const features = realpathSync(join(base, 'src/features')) + sep;
    for (const [key, target] of Object.entries(aliases)) {
      assert.equal(paths[key].length, 1);
      assert.equal(target, join(base, paths[key][0]));
      assert(realpathSync(target).startsWith(features), name + ' resolves outside features');
    }
  }
});
