import { renderPage, type PageOptions } from "./starter-page/render-page";

export const GREETING = "Hello Zephyr from Nitro!";

const PAGE: PageOptions = {
  title: "Nitro",
  slug: "server/nitro-hello-world",
  bundler: "nitro",
  stack: [
    { name: "Nitro", href: "https://nitro.build", logo: "/nitro.svg" },
  ],
  tagline: `${GREETING} A fetch handler renders this page at the edge. Every build becomes an immutable, versioned deployment with instant rollback.`,
};

export const homePage = () => renderPage(PAGE);
