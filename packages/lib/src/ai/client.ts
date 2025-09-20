import { createOpenAI } from "@ai-sdk/openai";
import { env } from "../env";

export const openai = createOpenAI({
  apiKey: env.OPENAI_API_KEY,
});

export const defaultChatModel: ReturnType<typeof openai> = openai("gpt-4o-mini");
