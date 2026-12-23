import { readdirSync } from "node:fs";
import { defineConfig } from "vite-plus";

const apps = readdirSync(new URL("./apps", import.meta.url)).join("|");

// The host loads each remote at run time, so no app or package may import the source of another app.
export default defineConfig({
  lint: {
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: `(^|/)apps/|^(\\.\\./)+(${apps})(/|$)|^vite_plus_|^vite-plus-host(/|$)`,
              message:
                "Do not import another app. Put shared code in packages, or load the remote at run time.",
            },
          ],
        },
      ],
    },
  },
});
