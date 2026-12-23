import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import type { Manifest } from '../server/releases.ts';

/** A local replacement for a Zephyr environment URL. publish() changes the release that it serves. */
export async function startOrigin() {
  let files: Record<string, string> = {};
  const server = createServer((request, response) => {
    const body = files[request.url!.slice(1)];
    if (body === undefined) return void response.writeHead(404).end();
    const etag = `"${createHash('sha256').update(body).digest('hex')}"`;
    if (request.headers['if-none-match'] === etag) return void response.writeHead(304).end();
    response.writeHead(200, { etag }).end(body);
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
