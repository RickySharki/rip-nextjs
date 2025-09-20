import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
  server: {
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
    DATABASE_URL: z.string().url(),
    MONGODB_URI: z.string().url(),
    AUTH_SECRET: z.string().min(32),
    OPENAI_API_KEY: z.string().min(1),
    WEB_URL: z.string().url(),
    BETTER_AUTH_URL: z.string().url().optional(),
  },
  runtimeEnv: {
    NODE_ENV: process.env.NODE_ENV,
    DATABASE_URL: process.env.DATABASE_URL,
    MONGODB_URI: process.env.MONGODB_URI,
    AUTH_SECRET: process.env.AUTH_SECRET,
    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
    WEB_URL: process.env.WEB_URL,
    BETTER_AUTH_URL: process.env.BETTER_AUTH_URL,
  },
});
