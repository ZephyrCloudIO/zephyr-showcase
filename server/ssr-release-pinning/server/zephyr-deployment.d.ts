// The client build writes zephyr-deployment.json (see vite.config.ts), and Git ignores it.
// This type lets `pnpm typecheck` run before the first build. TypeScript uses the real file when it exists.
declare module '*/zephyr-deployment.json' {
  const deployment: { url: string; snapshotId: string; applicationUid: string };
  export default deployment;
}
