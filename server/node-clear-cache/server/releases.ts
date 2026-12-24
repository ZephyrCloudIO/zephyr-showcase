import { createHash } from 'node:crypto';
import { rmSync } from 'node:fs';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import * as nodeModule from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

/** The content of release.json. See rolldown.config.ts. */
export interface Manifest {
  id: string;
  entry: string;
  /** The SHA-256 hash of each file, by file name. */
  files: Record<string, string>;
}

/** The exports of the entry file. */
export interface ReleaseModule {
  render(): Promise<string>;
  /** Stops timers and closes connections. Without it, they keep the old release in memory. */
  dispose?(): void | Promise<void>;
}

interface Release {
  id: string;
  directory: string;
  files: string[];
  module: ReleaseModule | undefined;
  activeRequests: number;
  replaced: boolean;
}

// @types/node does not have this function yet. It is undefined before the nightly of 2026-12-23.
const { clearCache } = nodeModule as {
  clearCache?: (
    specifier: string | URL,
    options: { parentURL: string | URL; resolver: 'import' | 'require' }
  ) => void;
};
export const canClearCache = typeof clearCache === 'function';

const TIMEOUT_MS = 10_000;

export class Releases {
  loaded = 0;
  cleared = 0;
  readonly #url: URL;
  readonly #clear: boolean;
  #root: string | undefined;
  #current: Release | undefined;
  #etag: string | null = null;

  constructor(options: { url: string; allowedHosts: string[]; clear?: boolean }) {
    this.#url = new URL(options.url);
    this.#clear = canClearCache && options.clear !== false;
    assertAllowed(this.#url, options.allowedHosts);
  }

  get currentId(): string | undefined {
    return this.#current?.id;
  }

  /** Runs one request on the live release. The release stays loaded until the request ends. */
  async use<T>(handle: (module: ReleaseModule) => Promise<T>): Promise<T> {
    const release = this.#current;
    if (!release) throw new Error('No release is loaded yet');
    release.activeRequests++;
    try {
      return await handle(release.module!);
    } finally {
      release.activeRequests--;
      await this.#unloadIfUnused(release);
    }
  }

  /**
   * Loads the release that the URL serves now. Returns false when it did not change.
   * After an error, the current release continues to serve. Do not run two refreshes at the same time.
   */
  async refresh(): Promise<boolean> {
    const response = await this.#fetch('release.json', this.#etag);
    if (response.status === 304) return false;
    const manifest = parseManifest(await response.json());

    const previous = this.#current;
    if (manifest.id !== previous?.id) {
      this.#current = await this.#load(manifest);
      if (previous) {
        previous.replaced = true;
        await this.#unloadIfUnused(previous);
      }
    }
    this.#etag = response.headers.get('etag');
    return manifest.id !== previous?.id;
  }

  async #load(manifest: Manifest): Promise<Release> {
    const files = Object.keys(manifest.files);
    // Download and check every file before the server writes or runs one of them.
    const contents = await Promise.all(files.map(file => this.#download(file, manifest.files[file]!)));

    this.#root ??= await createRoot();
    // Each load gets a new folder, so its import URL is new. A rollback must not repeat an import
    // request that was cleared: ECMA-262 does not define the result.
    const directory = join(this.#root, String(++this.loaded));
    await mkdir(directory);
    await Promise.all(files.map((file, index) => writeFile(join(directory, file), contents[index]!)));

    try {
      const module: ReleaseModule = await import(fileUrl(directory, manifest.entry));
      return { id: manifest.id, directory, files, module, activeRequests: 0, replaced: false };
    } catch (error) {
      await this.#remove(directory, files);
      throw error;
    }
  }

  async #download(file: string, hash: string): Promise<Buffer> {
    const response = await this.#fetch(file);
    const content = Buffer.from(await response.arrayBuffer());
    if (createHash('sha256').update(content).digest('hex') !== hash) {
      throw new Error(`${file} does not match its hash in release.json`);
    }
    return content;
  }

  async #unloadIfUnused(release: Release): Promise<void> {
    if (!release.replaced || release.activeRequests > 0 || !release.module) return;
    const { module } = release;
    release.module = undefined;
    try {
      await module.dispose?.();
    } catch (error) {
      console.warn(`Release ${release.id} failed in dispose():`, error);
    }
    await this.#remove(release.directory, release.files);
  }

  async #remove(directory: string, files: string[]): Promise<void> {
    if (this.#clear) {
      // clearCache() clears one module and not its imports, so clear every file of the release.
      // Do this before the files are removed, because clearCache() throws when it cannot find a file.
      for (const file of files) {
        clearCache!(fileUrl(directory, file), { parentURL: import.meta.url, resolver: 'import' });
      }
      this.cleared++;
    }
    await rm(directory, { recursive: true, force: true });
  }

  async #fetch(file: string, etag: string | null = null): Promise<Response> {
    const response = await fetch(new URL(file, this.#url), {
      headers: etag ? { 'if-none-match': etag } : {},
      // A redirect could leave the allowed hosts.
      redirect: 'error',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok && !(etag && response.status === 304)) {
      throw new Error(`${response.url} returned HTTP ${response.status}`);
    }
    return response;
  }
}

const fileUrl = (directory: string, file: string) => pathToFileURL(join(directory, file)).href;

async function createRoot(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), 'node-clear-cache-'));
  process.once('exit', () => rmSync(root, { recursive: true, force: true }));
  return root;
}

/** The server runs the code that it downloads, so it must trust the host. */
function assertAllowed({ protocol, hostname }: URL, allowedHosts: string[]) {
  const isLocal = hostname === '127.0.0.1' || hostname === 'localhost';
  const isAllowed = allowedHosts.some(host => hostname === host || hostname.endsWith(`.${host}`));
  if (!isAllowed || (protocol !== 'https:' && !isLocal)) {
    throw new Error(`Cannot load code from ${protocol}//${hostname}. Allowed hosts: ${allowedHosts.join(', ')}`);
  }
}

function parseManifest(value: unknown): Manifest {
  const { id, entry, files } = (value ?? {}) as Partial<Manifest>;
  const isValid =
    typeof id === 'string' &&
    typeof entry === 'string' &&
    typeof files === 'object' &&
    files !== null &&
    Object.hasOwn(files, entry) &&
    // Only plain names, so that a release cannot write outside its folder.
    Object.keys(files).every(file => /^[\w-][\w.-]*\.mjs$/.test(file));
  if (!isValid) throw new Error('release.json is not valid');
  return { id, entry, files };
}
