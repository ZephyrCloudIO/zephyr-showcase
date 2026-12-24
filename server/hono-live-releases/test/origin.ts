import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import type { Manifest } from '../hosts/source.ts';

/** A local replacement for a Zephyr environment URL. publish() changes the release that it serves. */
export async function startOrigin() {
  let files: Record<string, string> = {};
  const server = createServer((request, response) => {
    const body = files[request.url!.slice(1)];
    if (body === undefined) response.writeHead(404).end();
    else response.end(body);
  });
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));

  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    /** Serves index.mjs and the other modules. `change` can make the release invalid. */
    publish(id: string, modules: Record<string, string>, change?: (manifest: Manifest) => unknown) {
      const hashes = Object.entries(modules).map(([name, code]) => [
        name,
        createHash('sha256').update(code).digest('hex'),
      ]);
      const manifest: Manifest = { id, entry: 'index.mjs', files: Object.fromEntries(hashes) };
      change?.(manifest);
      files = { ...modules, 'release.json': JSON.stringify(manifest) };
    },
    close() {
      server.closeAllConnections();
      server.close();
    },
  };
}

/** A small release. It imports its text from a second file when a request arrives. */
export const files = (text: string, extra = '') => ({
  'index.mjs': `${extra}
    export default { async fetch(request) {
      const target = new URL(request.url).searchParams.get('fetch');
      if (target) return new Response(await fetch(target).then(() => 'open', () => 'blocked'));
      return new Response((await import('./text.mjs')).text, { headers: { 'x-text': '${text}' } });
    } };`,
  'text.mjs': `export const text = '${text}';`,
});

/** Releases that a host must reject, with the error for each one. */
export const brokenReleases: [error: RegExp, publish: (origin: Awaited<ReturnType<typeof startOrigin>>) => void][] = [
  [/does not match its hash/, origin => origin.publish('b1', files('bad'), manifest => void (manifest.files['text.mjs'] = 'x'))],
  [/HTTP 404/, origin => origin.publish('b2', files('bad'), manifest => void (manifest.files['missing.mjs'] = 'x'))],
  [/not valid/, origin => origin.publish('b3', files('bad'), manifest => void (manifest.files['../outside.mjs'] = 'x'))],
  [/broken release/, origin => origin.publish('b4', files('bad', `throw new Error('broken release');`))],
  [/HTTP 500/, origin => origin.publish('b5', { 'index.mjs': `export default { fetch: () => new Response('', { status: 500 }) };` })],
];
