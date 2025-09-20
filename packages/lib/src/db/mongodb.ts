import mongoose, { type ConnectOptions } from "mongoose";
import { env } from "../env";

let connectionPromise: Promise<typeof mongoose> | null = null;

export async function connectMongo() {
  if (!connectionPromise) {
    const options: ConnectOptions = {
      dbName: "rip",
    };
    connectionPromise = mongoose.connect(env.MONGODB_URI, options);
  }
  return connectionPromise;
}
