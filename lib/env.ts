import { z } from "zod";

import { debugLog } from "@/lib/debug-instrumentation";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.string().url(),
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: z.string().min(1),
  CLERK_SECRET_KEY: z.string().min(1),
  OPENAI_API_KEY: z.string().min(1),
  OPENAI_DEFAULT_MODEL: z.string().default("gpt-4.1-mini"),
  DEFAULT_LLM_PROVIDER: z.string().default("openai"),
  BLOB_READ_WRITE_TOKEN: z.string().min(1),
  SENTRY_DSN: z.string().optional(),
});

let cachedEnv: z.infer<typeof envSchema> | null = null;

export function getEnv() {
  // #region agent log
  debugLog({
    runId: "run-1",
    hypothesisId: "H1",
    location: "lib/env.ts:getEnv:entry",
    message: "Starting environment validation",
    data: {
      hasDatabaseUrl: Boolean(process.env.DATABASE_URL),
      hasBlobToken: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      hasOpenAiKey: Boolean(process.env.OPENAI_API_KEY),
      nodeEnv: process.env.NODE_ENV ?? null,
    },
  });
  // #endregion

  if (cachedEnv) {
    // #region agent log
    debugLog({
      runId: "run-1",
      hypothesisId: "H1",
      location: "lib/env.ts:getEnv:cache_hit",
      message: "Returning cached environment object",
      data: {},
    });
    // #endregion
    return cachedEnv;
  }

  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    // #region agent log
    debugLog({
      runId: "run-1",
      hypothesisId: "H1",
      location: "lib/env.ts:getEnv:validation_failed",
      message: "Environment validation failed",
      data: {
        issueCount: parsed.error.issues.length,
        issuePaths: parsed.error.issues.map((issue) => issue.path.join(".")),
      },
    });
    // #endregion
    const messages = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Environment validation failed: ${messages}`);
  }

  cachedEnv = parsed.data;
  // #region agent log
  debugLog({
    runId: "run-1",
    hypothesisId: "H1",
    location: "lib/env.ts:getEnv:validation_success",
    message: "Environment validation succeeded",
    data: {},
  });
  // #endregion
  return cachedEnv;
}
