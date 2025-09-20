import { Hono } from "hono";
import { cors } from "hono/cors";
import { prettyJSON } from "hono/pretty-json";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { aiRouter } from "./routes/ai";

const app = new Hono();

app.use("*", cors());
app.use(prettyJSON());

const pingSchema = z.object({
  message: z.string().min(1).max(128),
});

app.post("/ping", zValidator("json", pingSchema), (c) => {
  const { message } = c.req.valid("json");
  return c.json({ pong: message, at: new Date().toISOString() });
});

app.route("/ai", aiRouter);

app.get("/health", (c) => c.json({ status: "ok", at: new Date().toISOString() }));

const port = Number.parseInt(process.env.API_PORT ?? "3003", 10);

console.log(`API server listening on http://localhost:${port}`);

export default {
  port,
  fetch: app.fetch,
};
