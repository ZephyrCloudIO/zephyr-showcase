import { Hono } from "hono";
import { GREETING, page } from "./page";

const app = new Hono();

app.get("/", (c) => c.html(page));
app.get("/hello", (c) => c.text(GREETING));

export default app;
