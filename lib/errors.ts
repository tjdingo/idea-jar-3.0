import { nanoid } from "nanoid";

import type { ApiErrorCode } from "@/lib/types";

export class AppError extends Error {
  code: ApiErrorCode;
  status: number;
  traceId: string;
  details?: Record<string, unknown>;

  constructor(
    message: string,
    options?: {
      code?: ApiErrorCode;
      status?: number;
      traceId?: string;
      details?: Record<string, unknown>;
    },
  ) {
    super(message);
    this.name = "AppError";
    this.code = options?.code ?? "INTERNAL_ERROR";
    this.status = options?.status ?? 500;
    this.traceId = options?.traceId ?? createTraceId();
    this.details = options?.details;
  }
}

export function createTraceId() {
  return nanoid(14);
}
