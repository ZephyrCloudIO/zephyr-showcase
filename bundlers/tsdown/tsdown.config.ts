import { defineConfig } from 'tsdown'
import { withZephyr } from 'zephyr-rolldown-plugin'

type WriteBundle = NonNullable<ReturnType<typeof withZephyr>['writeBundle']>

function withZephyrRelativeAssetPaths() {
  const zephyr = withZephyr()

  return {
    ...zephyr,
    writeBundle(...[options, bundle]: Parameters<WriteBundle>) {
      if (!zephyr.writeBundle) return
      return zephyr.writeBundle.call(this, { ...options, dir: '' }, bundle)
    }
  }
}

export default defineConfig([
  {
    entry: ['./src/index.ts'],
    platform: 'neutral',
    dts: { generator: 'tsrs' },
  },
  {
    entry: ['./src/main.tsx'],
    platform: 'browser',
    dts: false,
    loader: { '.svg': 'dataurl' },
    clean: false,
    // The demo page has no import map, so it must include React.
    deps: { alwaysBundle: [/./], onlyBundle: false },
    env: {
      NODE_ENV: 'production'
    },
    plugins: [
      {
        name: 'emit-html',
        generateBundle() {
          const html = `
            <!doctype html>
            <html lang="en">
              <head>
                <meta charset="utf-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                <title>React + tsdown | Zephyr Cloud</title>
                <link rel="stylesheet" href="./style.css" />
              </head>
              <body>
                <div id="root"></div>
                <script type="module" src="./main.js"></script>
              </body>
            </html>
          `

          this.emitFile({
            type: 'asset',
            fileName: 'index.html',
            source: html,
          })
        },
      },
      withZephyrRelativeAssetPaths()
    ]
  }
])
