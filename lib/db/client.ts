import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { debugLog } from "@/lib/debug-instrumentation";
import { getEnv } from "@/lib/env";

let databaseClient: ReturnType<typeof drizzle> | null = null;

function getDb() {
  if (databaseClient) {
    // #region agent log
    debugLog({
      runId: "run-1",
      hypothesisId: "H2",
      location: "lib/db/client.ts:getDb:cache_hit",
      message: "Using cached database client",
      data: {},
    });
    // #endregion
    return databaseClient;
  }

  const env = getEnv();
  let databaseHost: string | null = null;
  try {
    databaseHost = new URL(env.DATABASE_URL).host;
  } catch {
    databaseHost = null;
  }
  // #region agent log
  debugLog({
    runId: "run-1",
    hypothesisId: "H2",
    location: "lib/db/client.ts:getDb:init",
    message: "Creating database client",
    data: {
      hasDatabaseUrl: Boolean(env.DATABASE_URL),
      databaseHost,
    },
  });
  // #endregion

  const sql = postgres(env.DATABASE_URL, {
    max: 10,
    idle_timeout: 20,
    connect_timeout: 10,
  });

  databaseClient = drizzle({ client: sql });
  // #region agent log
  debugLog({
    runId: "run-1",
    hypothesisId: "H2",
    location: "lib/db/client.ts:getDb:client_created",
    message: "Database client created",
    data: {},
  });
  // #endregion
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
