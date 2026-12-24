/**
 * Asks Zephyr which build an environment, tag, or semver range selects.
 *
 * Apps are private by default. The resolver answers for a private app only when
 * the request has a token that can read it. This file runs on the server only.
 */
export const ZEPHYR_API = 'https://api.zephyr-cloud.io';

export interface ResolverConfig {
  /** Another API address, for example a local mock. It never receives the token. */
  api?: string;
  /** Zephyr token with read access to the app. Not needed for a public app. */
  token?: string;
}

export interface Resolution {
  /** Immutable version origin of the selected build. */
  origin: string;
  /** Zephyr marked the answer as private. Shared caches must not store a page that uses it. */
  isPrivate: boolean;
}

/**
 * The bundler plugins use the same endpoint for `zephyr:dependencies`.
 * `url_mode=version` returns the immutable version URL behind the selector.
 */
export async function resolveSelector(
  applicationUid: string,
  selector: string,
  { api, token }: ResolverConfig = {}
): Promise<Resolution> {
  const url = new URL('/v2/builder-public-api/resolve', api || ZEPHYR_API);
  url.searchParams.set('name', applicationUid);
  url.searchParams.set('version', selector);
  url.searchParams.set('url_mode', 'version');

  const sendToken = Boolean(token) && url.origin === ZEPHYR_API;
  const response = await fetch(url, {
    headers: sendToken ? { authorization: `Bearer ${checkToken(token!)}` } : {},
    // Never follow a redirect: another host must not receive the token.
    redirect: 'manual',
    // A hanging connection should count as a failure, not hold a refresh open.
    signal: AbortSignal.timeout(5_000),
  });

  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new Error(explainFailure(applicationUid, selector, response.status, body, sendToken));
  }

  const { value } = (await response.json()) as { value: { default_url: string | null } | null };
  if (!value?.default_url) {
    throw new Error(`Zephyr returned no URL for ${applicationUid}@${selector}`);
  }
  return {
    origin: new URL(value.default_url).origin,
    isPrivate: /\b(private|no-store)\b/i.test(response.headers.get('cache-control') ?? ''),
  };
}

/**
 * `fetch` puts an invalid header value in its error text. A token with a line break
 * would then be in the logs, so reject it here with a message that does not show it.
 */
function checkToken(token: string): string {
  const trimmed = token.trim();
  if (!/^[\x21-\x7e]+$/.test(trimmed)) {
    throw new Error('ZEPHYR_API_TOKEN contains a space, a line break, or another invalid character.');
  }
  return trimmed;
}

/** For an app that the caller cannot read, Zephyr returns the same 404 as for an unknown app. */
function explainFailure(
  applicationUid: string,
  selector: string,
  status: number,
  body: string,
  sentToken: boolean
): string {
  if (status === 401 && sentToken) {
    return 'Zephyr rejected ZEPHYR_API_TOKEN (401). The token is not valid or has expired.';
  }
  if (status !== 404) return `Zephyr could not resolve ${applicationUid}@${selector}: ${status}`;
  if (!body.includes('NOT_FOUND_APPLICATION')) {
    return `Zephyr found no build for "${selector}" in ${applicationUid} (404). Check the environment, tag, or version range.`;
  }
  return sentToken
    ? `Zephyr returned 404 for ${applicationUid}. The token in ZEPHYR_API_TOKEN cannot read this app, or the app does not exist.`
    : `Zephyr returned 404 for ${applicationUid}. The app is private or does not exist. If it is private, set ZEPHYR_API_TOKEN on the server, or make the app public.`;
}
