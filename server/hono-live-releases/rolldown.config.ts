import { createHash } from 'node:crypto';
import { defineConfig, type Plugin } from 'rolldown';
import { withZephyr } from 'zephyr-rolldown-plugin';
import type { Manifest } from './hosts/source.ts';

const sha256 = (content: string) => createHash('sha256').update(content).digest('hex');

/** Lists the files of this release, so that a host can download and check each one. */
function releaseManifest(): Plugin {
  return {
    name: 'release-manifest',
    generateBundle(_options, bundle) {
      const chunks = Object.values(bundle).filter(file => file.type === 'chunk');
      const files = Object.fromEntries(chunks.map(chunk => [chunk.fileName, sha256(chunk.code)]));
      const manifest: Manifest = {
        id: sha256(JSON.stringify(files)).slice(0, 8),
        entry: chunks.find(chunk => chunk.isEntry)!.fileName,
        files,
      };
      this.emitFile({
        type: 'asset',
        fileName: 'release.json',
        source: JSON.stringify(manifest, null, 2),
      });
      this.emitFile({
        type: 'asset',
        fileName: 'index.html',
        source: `<!doctype html><title>hono-live-releases</title>
<p>This deployment holds a Hono app for a Node.js or Workers host. See <a href="release.json">release.json</a>.</p>`,
      });
    },
  };
}

export default defineConfig({
  input: 'src/index.ts',
  // The release must use web APIs only, because it runs in Node.js and in Workers.
  platform: 'browser',
  output: {
    // Do not set `dir`. The Zephyr plugin would serve the files under /dist/ and not at the root.
    // A new file name for each content, so a download cannot mix two releases.
    entryFileNames: '[name]-[hash].mjs',
    chunkFileNames: '[name]-[hash].mjs',
    minify: true,
  },
  plugins: [releaseManifest(), withZephyr()],
});
