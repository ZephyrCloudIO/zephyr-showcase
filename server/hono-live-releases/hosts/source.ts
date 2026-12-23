/** Downloads releases from a Zephyr environment. Both hosts use it, so it has web APIs only. */

/** The content of release.json. See rolldown.config.ts. */
export interface Manifest {
  id: string;
  entry: string;
  /** The SHA-256 hash of each file, by file name. */
  files: Record<string, string>;
}

export interface Release {
  id: string;
  entry: string;
  /** The code of each file, by file name. */
  files: Record<string, string>;
}

/** The default export of the entry file: a Hono app. */
export interface ReleaseApp {
  fetch(request: Request, env: { RUNTIME: string }): Response | Promise<Response>;
}

const TIMEOUT_MS = 10_000;

export class ReleaseSource {
  readonly #url: URL;

  /** `allowedHosts` is a list of hosts, separated by commas. It includes their subdomains. */
  constructor(url: string, allowedHosts: string) {
    this.#url = new URL(url);
    assertAllowed(this.#url, allowedHosts.split(',').map(host => host.trim()).filter(Boolean));
  }

  /** Downloads and checks the release that the URL serves now. Returns undefined when its ID is `currentId`. */
  async next(currentId?: string): Promise<Release | undefined> {
    const { id, entry, files } = parseManifest(JSON.parse(await this.#fetch('release.json')));
    if (id === currentId) return undefined;
    const contents = await Promise.all(
      Object.entries(files).map(async ([file, hash]) => {
        const content = await this.#fetch(file);
        if ((await sha256(content)) !== hash) {
          throw new Error(`${file} does not match its hash in release.json`);
        }
        return [file, content];
      })
    );
    return { id, entry, files: Object.fromEntries(contents) };
  }

  async #fetch(file: string): Promise<string> {
    const url = new URL(file, this.#url);
    // Do not follow redirects, because they could leave the allowed hosts.
    const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!response.ok) throw new Error(`${url} returned HTTP ${response.status}`);
    return response.text();
  }
}

/** Rejects a release that cannot answer a request. Run this before the release gets traffic. */
export async function assertHealthy(fetchRelease: (request: Request) => Response | Promise<Response>) {
  const response = await fetchRelease(new Request('https://release.invalid/'));
  await response.body?.cancel();
  if (response.status >= 500) throw new Error(`The release returned HTTP ${response.status} for GET /`);
}

/** The host runs the code that it downloads, so it must trust the server. */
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

async function sha256(content: string): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(content));
  return [...new Uint8Array(hash)].map(byte => byte.toString(16).padStart(2, '0')).join('');
}
