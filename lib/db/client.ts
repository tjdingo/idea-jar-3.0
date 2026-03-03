import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { getEnv } from "@/lib/env";

let databaseClient: ReturnType<typeof drizzle> | null = null;

function getDb() {
  if (databaseClient) {
    return databaseClient;
  }

  const env = getEnv();
  const sql = postgres(env.DATABASE_URL, {
    max: 10,
    idle_timeout: 20,
    connect_timeout: 10,
  });

  databaseClient = drizzle({ client: sql });
  return databaseClient;
}

export const db = new Proxy({} as ReturnType<typeof drizzle>, {
  get(_target, prop) {
    const client = getDb();
    const value = (client as unknown as Record<string, unknown>)[prop as string];

    if (typeof value === "function") {
      return (value as (...args: unknown[]) => unknown).bind(client);
    }
    return value;
  },
});
