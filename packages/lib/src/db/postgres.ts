import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { env } from "../env";

const pgClient = postgres(env.DATABASE_URL, {
  prepare: false,
  max: 5,
});

export const pgDb = drizzle(pgClient);

export type PgDatabase = typeof pgDb;
