import assert from 'node:assert/strict';

// This revision defines the Worker response headers understood by the runner.
export const adapterRevision = 'f869c485223fd68f657782ca480f09f6f54c12a1';

export function checkComposition(pin, classic) {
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
    assert.match(shake ?? '', /^(COMPOSED(-IN-WORKER)?|HIT)$/, 'Composition was not served');
    assert.equal(headers['x-zephyr-manifest-hash'], pin.manifestHash, 'Unexpected manifest');
  } else {
    assert(!shake || shake === 'BYPASS', 'Unexpected composition on a control');
  }
  return shake ?? 'direct';
}
