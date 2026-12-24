import { GREETING, homePage } from "./page";

export default {
  fetch(req: Request) {
    if (new URL(req.url).pathname === "/hello") return new Response(GREETING);
    return new Response(homePage(), { headers: { "content-type": "text/html; charset=utf-8" } });
  },
};
