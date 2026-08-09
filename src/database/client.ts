import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

function createClient() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL environment variable is not set");
  }

  const client = postgres(connectionString);
  return drizzle(client, { schema });
}

type DbClient = ReturnType<typeof createClient>;

// Lazy initialization to avoid crashing at build time
let _db: DbClient | undefined;

export const db = new Proxy({} as DbClient, {
  get(_target, prop) {
    if (!_db) {
      _db = createClient();
    }
    return (_db as unknown as Record<string | symbol, unknown>)[prop];
  },
});
