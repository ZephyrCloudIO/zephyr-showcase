import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { examples, ssr } from './matrix.mjs';
import { validateMatrix } from './proof.mjs';

// Combine Zephyr client upload records with separately deployed Fastify and Worker records.
// Never infer which snapshots a remote server used from the expected list.
export function assemble(builds, services, commit, publicOnly) {
  assert.equal(services.commit, commit);
  const pins = structuredClone(builds);
  for (const mode of ['vite', 'classic']) {
    const pin = pins.examples[ssr][mode];
    const server = services.ssr[mode];
    assert.equal(server.clientSnapshot, pin.snapshot, 'Wrong Fastify client build');
    pin.client = pin.url;
    pin.url = server.url;
  }
  if (!publicOnly) {
    for (const name of Object.keys(examples)) {
      pins.examples[name].composed = services.composed[name];
    }
  }
  validateMatrix(pins, commit, publicOnly);
  return pins;
}

if (import.meta.main) {
  const { values } = parseArgs({
    options: {
      builds: { type: 'string', default: 'preview-builds.json' },
      services: { type: 'string', default: 'services.json' },
      public: { type: 'boolean' },
    },
  });
  const read = async file => JSON.parse(await readFile(file, 'utf8'));
  const commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const pins = assemble(
    await read(values.builds),
    await read(values.services),
    commit,
    values.public
  );
  await writeFile(commit + '.json', JSON.stringify(pins, null, 2) + '\n', { flag: 'wx' });
}
