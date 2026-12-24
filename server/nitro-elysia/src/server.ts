import { Elysia } from "elysia";
import { CloudflareAdapter } from "elysia/adapter/cloudflare-worker";
import { GREETING, homePage } from "./page";

const app = new Elysia({
  adapter: CloudflareAdapter,
});

app.get("/", () => new Response(homePage(), { headers: { "content-type": "text/html; charset=utf-8" } }));
app.get("/hello", () => GREETING);

export default app.compile();
