import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { streamText, type CoreMessage } from "ai";
import { defaultChatModel } from "@rip/lib/ai";

const chatSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["system", "user", "assistant"]),
        content: z.string().min(1),
      }),
    )
    .min(1),
});

const aiRouter = new Hono();

aiRouter.post("/chat", zValidator("json", chatSchema), async (c) => {
  const { messages } = c.req.valid("json");

  const result = await streamText({
    model: defaultChatModel,
    messages: messages as CoreMessage[],
  });

  return result.toTextStreamResponse();
});

export { aiRouter };
