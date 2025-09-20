import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { env } from "../env";
import { pgDb } from "../db";

const authBaseURL = env.BETTER_AUTH_URL ?? env.WEB_URL;

export const auth = betterAuth({
  appName: "rip-nextjs",
  baseURL: authBaseURL,
  trustedOrigins: [env.WEB_URL],
  secret: env.AUTH_SECRET,
  database: drizzleAdapter(pgDb, {
    provider: "pg",
  }),
  emailAndPassword: {
    enabled: true,
  },
  session: {
    storeSessionInDatabase: true,
  },
});
