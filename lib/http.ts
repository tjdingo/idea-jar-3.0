import { NextResponse } from "next/server";

import { debugLog } from "@/lib/debug-instrumentation";
import { AppError, createTraceId } from "@/lib/errors";
import { logError, logInfo } from "@/lib/logging";
import type { ApiErrorPayload } from "@/lib/types";

export function ok<T>(data: T, status = 200) {
  const response = NextResponse.json(data, { status });
  return response;
}

export function fail(error: AppError) {
  const payload: ApiErrorPayload = {
    error: {
      code: error.code,
      message: error.message,
      traceId: error.traceId,
      details: error.details,
    },
  };

  const response = NextResponse.json(payload, { status: error.status });
  response.headers.set("x-trace-id", error.traceId);
  return response;
}

export async function withApi<T>(
  fn: (ctx: { traceId: string }) => Promise<T>,
): Promise<NextResponse<T | ApiErrorPayload>> {
  const traceId = createTraceId();
  const startedAt = Date.now();

  try {
    logInfo("api_request_started", { traceId });
    const data = await fn({ traceId });
    logInfo("api_request_success", { traceId, elapsedMs: Date.now() - startedAt });
    const response = ok(data);
    response.headers.set("x-trace-id", traceId);
    response.headers.set("x-response-time-ms", String(Date.now() - startedAt));
    return response;
  } catch (error) {
    if (error instanceof AppError) {
      error.traceId ||= traceId;
      logError("api_request_error", {
        traceId: error.traceId,
        code: error.code,
        status: error.status,
        details: error.details,
      });
      return fail(error);
    }

    const unknownError = new AppError("Unexpected server error.", {
      code: "INTERNAL_ERROR",
      status: 500,
      traceId,
    });

    // #region agent log
    debugLog({
      runId: "run-1",
      hypothesisId: "H5",
      location: "lib/http.ts:withApi:unknown_error",
      message: "Unhandled error reached API boundary",
      data: {
        errorName: error instanceof Error ? error.name : typeof error,
        errorMessage: error instanceof Error ? error.message : String(error),
        errorStackTop:
          error instanceof Error && error.stack
            ? error.stack.split("\n").slice(0, 2).join(" | ")
            : null,
      },
    });
    // #endregion

    logError("api_error", {
      traceId,
      error,
    });

    return fail(unknownError);
  }
}
