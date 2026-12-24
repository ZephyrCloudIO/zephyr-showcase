/**
 * Decides which Zephyr deployment serves the client for a request, and whether
 * this server can safely server-render it.
 */
import { StaleCache } from './stale-cache';
import pinned from './zephyr-deployment.json';
import { resolveSelector, type Resolution, type ResolverConfig } from './zephyr-resolver';

const RESOLVE_TTL_MS = 15_000;

export interface Release {
  /** Origin of the client build to use for this request. */
  origin: string;
  /** Human-readable description, e.g. "production" or "pinned build". */
  label: string;
  /**
   * True when the selected build is the one this server was built with. Only then
   * does server markup match what the browser's JavaScript will render.
   */
  matchesServer: boolean;
  /** Zephyr marked the answer as private, so shared caches must not store the page. */
  isPrivate: boolean;
}

const pinnedOrigin = new URL(pinned.url).origin;
const resolutions = new StaleCache<Resolution>(RESOLVE_TTL_MS);

/**
 * Without a selector the server renders against the client build it was built with
 * (lockstep). With a selector such as `production`, a tag name, or a semver range,
 * Zephyr decides, so a release or rollback in Zephyr changes what users get.
 */
export async function resolveRelease(
  selector: string | undefined,
  config?: ResolverConfig
): Promise<Release> {
  if (!selector) {
    return { origin: pinnedOrigin, label: 'pinned build', matchesServer: true, isPrivate: false };
  }

  // Re-resolved every 15 seconds. If the API can't be reached, the last build
  // resolved for this selector keeps serving, so an outage doesn't take the site down.
  const { origin, isPrivate } = await resolutions.get(selector, () =>
    resolveSelector(pinned.applicationUid, selector, config)
  );
  return { origin, label: selector, matchesServer: origin === pinnedOrigin, isPrivate };
}
