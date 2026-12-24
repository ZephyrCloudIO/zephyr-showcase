import { rmSync } from 'node:fs';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import * as nodeModule from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { assertHealthy, type Release, type ReleaseApp, type ReleaseSource } from './source.ts';

interface LoadedRelease {
  id: string;
  directory: string;
  files: string[];
  app: ReleaseApp | undefined;
  activeRequests: number;
  replaced: boolean;
}

// @types/node does not have this function yet. Only Node.js nightly builds have it.
const { clearCache } = nodeModule as {
  clearCache?: (url: string, options: { parentURL: string; resolver: 'import' }) => void;
};
export const canClearCache = typeof clearCache === 'function';

const env = { RUNTIME: `Node.js ${process.version}` };

/** Runs releases in this process and frees each old one with module.clearCache(). */
export class NodeReleases {
  loaded = 0;
  cleared = 0;
  readonly #source: ReleaseSource;
  #root: string | undefined;
  #current: LoadedRelease | undefined;

  constructor(source: ReleaseSource) {
    this.#source = source;
  }

  get currentId(): string | undefined {
    return this.#current?.id;
  }

  /** Sends one request to the live release. The release stays loaded until the response body ends. */
  async fetch(request: Request): Promise<Response> {
    const release = this.#current;
    if (!release) return new Response('No release is loaded yet', { status: 503 });
    release.activeRequests++;
    const done = () => {
      release.activeRequests--;
      return this.#unloadIfUnused(release);
    };
    try {
      const response = await release.app!.fetch(request, env);
      if (!response.body) {
        await done();
        return response;
      }
      return new Response(response.body.pipeThrough(onEnd(done)), response);
    } catch (error) {
      await done();
      throw error;
    }
  }

  /**
   * Loads the release that the source serves now. Returns false when it did not change.
   * After an error, the current release continues to serve. Do not run two refreshes at the same time.
   */
  async refresh(): Promise<boolean> {
    const next = await this.#source.next(this.#current?.id);
    if (!next) return false;
    const previous = this.#current;
    this.#current = await this.#load(next);
    if (previous) {
      previous.replaced = true;
      await this.#unloadIfUnused(previous);
    }
    return true;
  }

  async #load({ id, entry, files }: Release): Promise<LoadedRelease> {
    this.#root ??= await createRoot();
    // Each load gets a new folder, so its import URL is new. A rollback must not repeat an import
    // request that was cleared: ECMA-262 does not define the result.
    const directory = join(this.#root, String(++this.loaded));
    await mkdir(directory);
    await Promise.all(
      Object.entries(files).map(([file, content]) => writeFile(join(directory, file), content))
    );
    try {
      const { default: app }: { default: ReleaseApp } = await import(fileUrl(directory, entry));
      await assertHealthy(request => app.fetch(request, env));
      return { id, directory, files: Object.keys(files), app, activeRequests: 0, replaced: false };
    } catch (error) {
      await this.#remove(directory, Object.keys(files));
      throw error;
    }
  }

  async #unloadIfUnused(release: LoadedRelease): Promise<void> {
    if (!release.replaced || release.activeRequests > 0 || !release.app) return;
    release.app = undefined;
    await this.#remove(release.directory, release.files);
  }

  async #remove(directory: string, files: string[]): Promise<void> {
    if (clearCache) {
      // clearCache() clears one module and not its imports, so clear every file of the release.
      // Do this before the files are removed, because clearCache() throws when it cannot find a file.
      for (const file of files) {
        clearCache(fileUrl(directory, file), { parentURL: import.meta.url, resolver: 'import' });
      }
      this.cleared++;
    }
    await rm(directory, { recursive: true, force: true });
  }
}

/** Calls `done` when the body ends or when the client disconnects. */
function onEnd(done: () => Promise<void>): TransformStream<Uint8Array<ArrayBuffer>, Uint8Array<ArrayBuffer>> {
  // TypeScript does not know the `cancel` callback yet.
  const transformer: Transformer & { cancel(): Promise<void> } = { flush: done, cancel: done };
  return new TransformStream(transformer);
}

const fileUrl = (directory: string, file: string) => pathToFileURL(join(directory, file)).href;

async function createRoot(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), 'hono-live-releases-'));
  process.once('exit', () => rmSync(root, { recursive: true, force: true }));
  return root;
}
