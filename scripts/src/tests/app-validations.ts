interface AppValidation {
  uniqueText: string[];
  required?: boolean;
}

// App-specific validation rules with unique content to verify correct deployment
export const APP_VALIDATIONS: Record<string, AppValidation> = {
  // Framework-specific apps
  "angular-vite-zephyr-template": {
    uniqueText: ["Angular", "Starter", "Zephyr Cloud"],
  },
  "react-vite-ts": {
    uniqueText: ["Vite", "Starter", "Zephyr Cloud"],
  },
  "ember-vite": {
    uniqueText: ["Ember", "Starter", "Zephyr Cloud"],
  },
  "solid-zephyr-template": {
    uniqueText: ["Solid", "Starter", "Zephyr Cloud"],
  },
  "svelte-zephyr-template": {
    uniqueText: ["Svelte", "Starter", "Zephyr Cloud"],
  },
  "modernjs": {
    uniqueText: ["ModernJS", "Starter", "Zephyr Cloud"],
  },
  "nitro-elysia": {
    uniqueText: ["Hello Zephyr from Elysia and Nitro!"],
  },
  "nitro-hello-world": {
    uniqueText: ["Hello Zephyr from Nitro!"],
  },
  "nitro-hono": {
    uniqueText: ["Hello Zephyr from Hono and Nitro!"],
  },
  // SSR examples: the Zephyr URL serves the client-rendered fallback of each app.
  "ssr-html-shell": {
    uniqueText: ["Zephyr SSR HTML Shell"],
  },
  "ssr-release-pinning": {
    uniqueText: ["Zephyr SSR Release Pinning"],
  },
  "ssr-snapshot-assets": {
    uniqueText: ["Zephyr SSR Snapshot Assets"],
  },
  "nx-ng": {
    uniqueText: ["Welcome", "Hello there"],
  },
  "parcel-react": {
    uniqueText: ["Parcel", "Starter", "Zephyr Cloud"],
  },
  "rspack-react-starter": {
    uniqueText: ["Rspack", "React"],
  },
  "rolldown-react": {
    uniqueText: ["Rolldown", "Starter", "Zephyr Cloud"],
  },
  "rollup-react-ts": {
    uniqueText: ["Rollup", "Starter", "Zephyr Cloud"],
  },
  "rspress-ssg": {
    uniqueText: ["My Site", "A cool website!"],
  },

  // Module Federation apps
  "create-mf-app-rspack-host": {
    uniqueText: ["with zephyr", "react", "TypeScript"],
  },
  "webpack-store-host": {
    required: true,
    uniqueText: ["Zephyr Store", "Shop the Drop", "BYOC Travel Pack", "Frequently Federated Together", "Your Cart", "Release channels", "Inspect Config"],
  },
  "webpack-store-catalog": {
    required: true,
    uniqueText: ["Catalog · Webpack", "Edge Hoodie", "BYOC Travel Pack"],
  },
  "webpack-store-product": {
    required: true,
    uniqueText: ["Product · Webpack", "Add to cart"],
  },
  "webpack-store-checkout": {
    required: true,
    uniqueText: ["Checkout · Webpack", "Your Cart", "Proceed to Checkout"],
  },
  "webpack-store-account": {
    required: true,
    uniqueText: ["Account · Webpack", "Release channels", "Manage channels"],
  },
  "webpack-store-design": {
    required: true,
    uniqueText: ["Design system · Webpack", "Obsidian Emerald", "Aurora Precision"],
  },
  host: {
    uniqueText: ["Hello there", "Welcome host", "Remote1", "Remote2"],
  },
  "rspack-remote1": {
    uniqueText: ["Hello there", "Welcome rspack_remote1"],
  },
  "rspack-remote2": {
    uniqueText: ["Hello there", "Welcome rspack_remote2"],
  },
  shell: {
    uniqueText: ["Hello there", "Welcome shell"],
  },
  remote1: {
    uniqueText: ["Remote 1", "Module Federation"],
  },
  remote2: {
    uniqueText: ["Remote 2", "Module Federation"],
  },

  // Airbnb clone microfrontends
  "airbnb-react-host": {
    uniqueText: ["Airbnb", "your home"],
  },
  "airbnb-categories": {
    uniqueText: ["Beach", "Windmills"],
  },
  "airbnb-favorites": {
    uniqueText: ["Favorites", "favorited"],
  },
  "airbnb-home": {
    uniqueText: ["Americas", "Europe"],
  },
  "airbnb-properties": {
    uniqueText: ["Properties", "List of your properties"],
  },
  "airbnb-reservations": {
    uniqueText: ["Reservations", "Bookings on your properties"],
  },
  "airbnb-trips": {
    uniqueText: ["Trips", "Where you've been and where you're going"],
  },

  // Basehref examples
  "basehref-rspack-app": {
    uniqueText: ["Rspack", "React", "TypeScript"],
  },
  "basehref-vite-app": {
    uniqueText: ["BaseHref Vite Example", "Configuration Info"],
  },
  "basehref-webpack-app": {
    uniqueText: ["BaseHref Webpack Example", "Navigation"],
  },

  // Tractor v2 microfrontends
  "tractor-v2-app": {
    uniqueText: [
      "Machines",
      "Stores",
      "Classic Tractors",
      "Autonomous Tractors",
    ],
  },
  "tractor-v2-checkout": {
    uniqueText: ["Checkout Remote", "Cart Page"],
  },
  "tractor-v2-decide": {
    uniqueText: ["Decide Remote", "Product Page"],
  },
  "tractor-v2-explore": {
    uniqueText: ["Explore Remote", "Home Page"],
  },

  // Team microfrontends
  "team-blue": {
    uniqueText: ["basket", "item"],
  },
  "team-green": {
    uniqueText: ["Related", "Products"],
  },
  "team-red": {
    uniqueText: ["The Model Store", "Tractor"],
  },

  // Other
  "vite-plus-host": {
    uniqueText: ["Zephyr Store", "Sub-ms Mechanical Keyboard", "Frequently Federated Together", "Your Cart", "Release channels"],
    required: true,
  },
  "vite-plus-catalog": {
    uniqueText: ["Catalog · Vite+", "Federation Field Jacket"],
    required: true,
  },
  "vite-plus-product": {
    uniqueText: ["Product · Vite+", "Edge Hoodie", "Add to cart"],
    required: true,
  },
  "vite-plus-checkout": {
    uniqueText: ["Checkout · Vite+", "Your Cart", "ZEPHYR20"],
    required: true,
  },
  "vite-plus-account": {
    uniqueText: ["Account · Vite+", "Ada Park", "Release channels"],
    required: true,
  },
  "vite-plus-design": {
    uniqueText: ["Design system · Vite+", "Obsidian Emerald", "Aurora Precision"],
    required: true,
  },
  "vite-host": {
    uniqueText: ["Zephyr Store", "Edge Hoodie", "Frequently Federated Together", "Your Cart", "Release channels"],
  },
  "vite-remote": {
    uniqueText: ["Account · Vite", "Release channels"],
  },
  "vite-rspack": {
    uniqueText: ["Catalog · Rspack", "Edge Hoodie"],
  },
  "vite-webpack": {
    uniqueText: ["Checkout · Webpack", "Your Cart"],
  },
  "vite-product": {
    uniqueText: ["Product · Rspack", "Add to cart"],
  },
  "vite-design": {
    uniqueText: ["Design system · Rspack", "Obsidian Emerald", "Aurora Precision"],
  },
  "-react-vite-nx-source": {
    uniqueText: ["Welcome react-vite-nx", "Hello there"],
  },
  "nx-store-host": {
    uniqueText: ["Zephyr Store", "Inspect Config", "Frequently Federated Together", "Your Cart", "Release channels"],
    required: true,
  },
  "nx-catalog": {
    uniqueText: ["Catalog · Nx", "Edge Hoodie", "BYOC Travel Pack"],
    required: true,
  },
  "nx-product": {
    uniqueText: ["Product · Nx", "Edge Hoodie", "Add to cart"],
    required: true,
  },
  "nx-account": {
    uniqueText: ["Account · Nx", "Release channels", "Manage channels"],
    required: true,
  },
  "nx-design": {
    uniqueText: ["Design system · Nx", "Obsidian Emerald", "Aurora Precision"],
    required: true,
  },
  "nx-checkout": {
    uniqueText: ["Checkout · Nx", "Your Cart", "ZEPHYR20"],
    required: true,
  },
  "turbo-store-host": {
    uniqueText: ["Zephyr Store", "Inspect Config", "Frequently Federated Together", "Your Cart", "Release channels"],
    required: true,
  },
  "turbo-catalog": {
    uniqueText: ["Catalog · Turborepo", "Edge Hoodie", "BYOC Travel Pack"],
    required: true,
  },
  "turbo-product": {
    uniqueText: ["Product · Turborepo", "Edge Hoodie", "Add to cart"],
    required: true,
  },
  "turbo-account": {
    uniqueText: ["Account · Turborepo", "Release channels", "Manage channels"],
    required: true,
  },
  "turbo-design": {
    uniqueText: ["Design system · Turborepo", "Obsidian Emerald", "Aurora Precision"],
    required: true,
  },
  "turbo-checkout": {
    uniqueText: ["Checkout · Turborepo", "Your Cart", "ZEPHYR20"],
    required: true,
  },
  astro: {
    uniqueText: ["Astro", "Starter", "Zephyr Cloud"],
  },
  "nl-rsbuild-host": {
    uniqueText: ["Zephyr Store", "Edge Hoodie", "Frequently Federated Together", "Your Cart", "Release channels", "Obsidian Emerald v1.4"],
    required: true,
  },
  "nl-rsbuild-catalog": {
    uniqueText: ["Catalog · Rsbuild", "Edge Hoodie"],
    required: true,
  },
  "nl-rsbuild-product": {
    uniqueText: ["Product · Rsbuild", "Add to cart"],
    required: true,
  },
  "nl-rsbuild-checkout": {
    uniqueText: ["Checkout · Rsbuild", "Your Cart"],
    required: true,
  },
  "nl-rsbuild-account": {
    uniqueText: ["Account · Rsbuild", "Release channels"],
    required: true,
  },
  "nl-rsbuild-emerald": {
    uniqueText: ["Design system · Rsbuild", "Obsidian Emerald v1.4", "Edge Hoodie"],
    required: true,
  },
  "nl-rsbuild-aurora": {
    uniqueText: ["Design system · Rsbuild", "Aurora Precision v2.0", "Edge Hoodie"],
    required: true,
  },
  "angular-vite-store-host": {
    uniqueText: [
      "Zephyr Store",
      "NEVER LOCALHOST",
      "Sub-ms Mechanical Keyboard",
      "Frequently Federated Together",
      "Your Cart",
      "Release channels",
      "Inspect Config",
    ],
    required: true,
  },
  "angular-vite-catalog": {
    uniqueText: ["Catalog · Vite", "Edge Hoodie", "Sub-ms Mechanical Keyboard"],
    required: true,
  },
  "angular-vite-product": {
    uniqueText: ["Product · Vite", "Edge Hoodie", "Frequently Federated Together"],
    required: true,
  },
  "angular-vite-checkout": {
    uniqueText: ["Checkout · Vite", "Your Cart", "ZEPHYR20", "Proceed to Checkout"],
    required: true,
  },
  "angular-vite-account": {
    uniqueText: ["Account · Vite", "Ada Park", "Release channels", "Manage channels"],
    required: true,
  },
  "angular-vite-design": {
    uniqueText: ["Design system · Vite", "Obsidian Emerald v1.4", "Aurora Precision v2.0"],
    required: true,
  },
  "angular-rsbuild-store-host": {
    uniqueText: [
      "Zephyr Store",
      "NEVER LOCALHOST",
      "Sub-ms Mechanical Keyboard",
      "Frequently Federated Together",
      "Your Cart",
      "Release channels",
      "Inspect Config",
    ],
    required: true,
  },
  "angular-rsbuild-catalog": {
    uniqueText: ["Catalog · Rsbuild", "Edge Hoodie", "Sub-ms Mechanical Keyboard"],
    required: true,
  },
  "angular-rsbuild-product": {
    uniqueText: ["Product · Rsbuild", "Edge Hoodie", "Frequently Federated Together"],
    required: true,
  },
  "angular-rsbuild-checkout": {
    uniqueText: ["Checkout · Rsbuild", "Your Cart", "ZEPHYR20", "Proceed to Checkout"],
    required: true,
  },
  "angular-rsbuild-account": {
    uniqueText: ["Account · Rsbuild", "Ada Park", "Release channels", "Manage channels"],
    required: true,
  },
  "angular-rsbuild-design": {
    uniqueText: ["Design system · Rsbuild", "Obsidian Emerald v1.4", "Aurora Precision v2.0"],
    required: true,
  },
  "tanstack-store-rsbuild-host": {
    uniqueText: ["Zephyr Store", "See How Remotes Compose", "Edge Hoodie", "Frequently Federated Together", "Your Cart", "Release channels"],
    required: true,
  },
  "tanstack-store-rsbuild-catalog": {
    uniqueText: ["Catalog · Rsbuild", "Edge Hoodie", "Federation Field Jacket"],
    required: true,
  },
  "tanstack-store-rsbuild-checkout": {
    uniqueText: ["Checkout · Rsbuild", "Your Cart", "Add Edge Hoodie"],
    required: true,
  },
  "tanstack-store-rsbuild-product": {
    uniqueText: ["Product · Rsbuild", "Edge Hoodie", "Add to cart"],
    required: true,
  },
  "tanstack-store-rsbuild-account": {
    uniqueText: ["Account · Rsbuild", "Ada Park", "Release channels"],
    required: true,
  },
  "tanstack-store-rsbuild-design-system": {
    uniqueText: ["Design system · Rsbuild", "Obsidian Emerald", "Aurora Precision"],
    required: true,
  },
  "ssr-store-host": {
    uniqueText: [
      "Browser only",
      "See How Remotes Compose",
      "Inspect Config",
      "Frequently Federated Together",
      "Release channels",
      "Proceed to Checkout",
      "Product card release",
      "Preview candidate",
      "Edge Hoodie",
      "Snapshot Ceramic Mug",
    ],
    required: true,
  },
  "ssr-store-catalog": {
    uniqueText: ["Catalog · Rsbuild", "Edge Hoodie", "Federation Field Jacket"],
    required: true,
  },
  "ssr-store-account": {
    uniqueText: ["Account · Rsbuild", "Ada Park", "Release channels"],
    required: true,
  },
  "ssr-store-checkout": {
    uniqueText: ["Checkout · Rsbuild", "Your Cart", "Proceed to Checkout"],
    required: true,
  },
  "ssr-store-design-system": {
    uniqueText: ["Design system · Rsbuild", "Obsidian Emerald", "Aurora Precision"],
    required: true,
  },
  "ssr-store-product": {
    uniqueText: ["Product card remote", "Edge Hoodie", "Snapshot Ceramic Mug"],
    required: true,
  },
  // TODO: pending checks for deployment
  // Snapshot assets have incorrect pathing
  // "react-components-starter": {
  //   uniqueText: [""],
  // },
  "tanstack-start": {
    uniqueText: ["TanStack Start", "Starter", "Zephyr Cloud"],
  },
  "rspack-react": {
    uniqueText: ["Rspack", "Starter", "Zephyr Cloud"],
  },
  "rspress": {
    uniqueText: ["My Site", "A cool website!"],
  },
  "vite-angular": {
    uniqueText: ["Angular", "Starter", "Zephyr Cloud"],
  },
  "vite-ember": {
    uniqueText: ["Ember", "Vite", "Zephyr Cloud"],
  },
  "vite-react": {
    uniqueText: ["Vite", "Starter", "Zephyr Cloud"],
  },
  "vite-svelte": {
    uniqueText: ["Svelte", "Starter", "Zephyr Cloud"],
  },
  "vite-solid": {
    uniqueText: ["Solid", "Starter", "Zephyr Cloud"],
  },
  "tsdown-react-components": {
    uniqueText: ["tsdown", "Starter", "Zephyr Cloud"],
  },
  "zephyr-example-astro": {
    uniqueText: ["Astro", "Starter", "Zephyr Cloud"],
  }
};
