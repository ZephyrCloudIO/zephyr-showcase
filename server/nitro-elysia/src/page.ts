import { renderPage, type PageOptions } from "./starter-page/render-page";

export const GREETING = "Hello Zephyr from Elysia and Nitro!";

const PAGE: PageOptions = {
  title: "Elysia + Nitro",
  slug: "server/nitro-elysia",
  bundler: "nitro",
  stack: [
    { name: "Elysia", href: "https://elysiajs.com", logo: "/elysia.svg" },
    { name: "Nitro", href: "https://nitro.build", logo: "/nitro.svg" },
  ],
  tagline: `${GREETING} An Elysia route renders this page at the edge. Every build becomes an immutable, versioned deployment with instant rollback.`,
};

export const homePage = () => renderPage(PAGE);
