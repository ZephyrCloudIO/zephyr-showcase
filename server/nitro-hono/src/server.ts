import { Hono } from "hono";
import { GREETING, homePage } from "./page";

const app = new Hono();

app.get("/", (c) => c.html(homePage()));
app.get("/hello", (c) => c.text(GREETING));

export default app;
