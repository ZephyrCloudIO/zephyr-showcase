import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

// This revision defines the Worker response headers understood by the runner.
export const adapterRevision = 'bb2878477e61d1510a34e6e33b5ee11dc131968f';

export function checkComposition(pin, classic) {
  if (pin.release) {
    assert.equal(pin.release.schema, 1);
    assert.equal(
      createHash('sha256').update(JSON.stringify(pin.release)).digest('hex'),
      pin.manifestHash
    );
    assert.deepEqual(
      pin.release.selections.map(s => [s.appUid, s.snapshot]),
      [classic, ...[...classic.remotes].sort((a, b) => (a.uid < b.uid ? -1 : 1))].map(p => [
        p.uid,
        p.snapshot,
      ])
    );
    for (const p of pin.release.selections) assert.match(p.sha256, /^[a-f0-9]{64}$/);
    assert(pin.release.files['main.js'] && pin.release.files['main.css']);
    assert.match(pin.workerVersion, /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/);
    assert(pin.url.startsWith('https://' + pin.workerVersion.slice(0, 8) + '-'));
    assert.equal(pin.version, pin.buildId);
    assert.match(pin.buildId, /^\d+$/);
    assert(pin.snapshot.split('.')[0].endsWith('-' + pin.buildId));
    assert(new URL(pin.client).hostname.includes('-' + pin.buildId + '-'));
    assert.equal(pin.release.compiler, 'esbuild@0.28.2+rolldown@1.5.1');
    for (const digest of Object.values(pin.release.files)) assert.match(digest, /^[a-f0-9]{64}$/);
  }
  assert.equal(pin.adapterRevision, adapterRevision, 'Unexpected With TAP revision');
  assert.equal(pin.hostSnapshot, classic.snapshot, 'Composer used a different host');
  assert.deepEqual(
    pin.remoteSnapshots,
    classic.remotes.map(r => r.snapshot).sort(),
    'Composer used a different remote set'
  );
  assert.match(pin.manifestHash ?? '', /^[a-f0-9]{16,128}$/i);
}

export function verifyHeaders(mode, headers, pin) {
  const shake = headers['x-zephyr-edge-shake'];
  if (mode === 'composed') {
    if (pin.release) {
      assert.equal(shake, 'RELEASE-LINKED');
      assert.equal(headers['x-zephyr-linker-revision'], adapterRevision);
      assert.equal(headers['x-zephyr-client'], pin.client);
    } else assert.match(shake ?? '', /^(COMPOSED(-IN-WORKER)?|HIT)$/, 'Composition was not served');
    assert.equal(headers['x-zephyr-manifest-hash'], pin.manifestHash, 'Unexpected manifest');
  } else {
    assert(!shake || shake === 'BYPASS', 'Unexpected composition on a control');
  }
  return shake ?? 'direct';
}
