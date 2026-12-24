import { defineConfig } from 'rolldown';
import { withZephyr } from 'zephyr-rolldown-plugin';

const HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>React + Rolldown | Zephyr Cloud</title>
    <link rel="stylesheet" href="./main.css" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="./main.js"></script>
  </body>
</html>
`;

/** Rolldown does not bundle CSS. This plugin writes all imported CSS files to main.css. */
function css() {
  const files = new Map();
  return {
    name: 'css',
    transform: {
      filter: { id: /\.css$/ },
      handler(code, id) {
        files.set(id, code);
        return { code: '', moduleType: 'js', moduleSideEffects: true };
      },
    },
    generateBundle() {
      const imported = [...this.getModuleIds()].filter(id => files.has(id));
      this.emitFile({
        type: 'asset',
        fileName: 'main.css',
        source: imported.map(id => files.get(id)).join('\n'),
      });
    },
  };
}

function html() {
  return {
    name: 'html',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'index.html', source: HTML });
    },
  };
}

export default defineConfig({
  input: 'src/main.tsx',
  moduleTypes: { '.svg': 'dataurl' },
  // React uses this value to select its production code.
  transform: { define: { 'process.env.NODE_ENV': JSON.stringify('production') } },
  plugins: [css(), html(), withZephyr()],
});
