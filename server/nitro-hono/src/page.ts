import { renderPage, type PageOptions } from "./starter-page/render-page";

export const GREETING = "Hello Zephyr from Hono and Nitro!";

const PAGE: PageOptions = {
  title: "Hono + Nitro",
  slug: "server/nitro-hono",
  bundler: "nitro",
  stack: [
    { name: "Hono", href: "https://hono.dev", logo: "/hono.svg" },
    { name: "Nitro", href: "https://nitro.build", logo: "/nitro.svg" },
  ],
  tagline: `${GREETING} A Hono route renders this page at the edge. Every build becomes an immutable, versioned deployment with instant rollback.`,
};

export const homePage = () => renderPage(PAGE);
