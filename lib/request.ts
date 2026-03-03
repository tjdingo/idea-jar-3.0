import { ZodError, type z } from "zod";

import { AppError } from "@/lib/errors";

export async function parseJson<T extends z.ZodTypeAny>(request: Request, schema: T): Promise<z.infer<T>> {
  try {
    const payload = await request.json();
    return schema.parse(payload);
  } catch (error) {
    if (error instanceof ZodError) {
      throw new AppError("Request validation failed.", {
        code: "BAD_REQUEST",
        status: 400,
        details: { issues: error.issues },
      });
    }

    throw new AppError("Invalid JSON body.", {
      code: "BAD_REQUEST",
      status: 400,
    });
  }
}
