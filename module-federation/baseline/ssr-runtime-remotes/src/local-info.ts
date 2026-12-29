import type { RenderInfo } from './render-info';
import { fixedOrigins, names, type RemoteName } from './shared/remotes';

export function localInfo(origin: string, runtime: string): RenderInfo {
  const builds = Object.fromEntries(names.map(key => [key, { url: origin }])) as Record<
    RemoteName,
    { url: string }
  >;
  return {
    hostOrigin: origin,
    origins: fixedOrigins(builds),
    runtime,
    unavailable: [],
    cohort: 'stable',
    release: 'local build',
    remoteOrigin: origin,
    bucket: 12,
    percent: 0,
    preview: false,
  };
}
