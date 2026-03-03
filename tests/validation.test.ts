import { describe, expect, test } from "vitest";

import { createJarSchema, createEventSchema, sendAssistantMessageSchema } from "@/lib/validation";

describe("validation schemas", () => {
  test("validates jar creation payload", () => {
    const result = createJarSchema.safeParse({ name: "Weekend plans" });
    expect(result.success).toBe(true);
  });

  test("rejects empty event idea ids", () => {
    const result = createEventSchema.safeParse({
      jarId: crypto.randomUUID(),
      title: "Dinner plan",
      ideaIds: [],
      scheduledFor: new Date().toISOString(),
    });
    expect(result.success).toBe(false);
  });

  test("accepts assistant send message payload", () => {
    const result = sendAssistantMessageSchema.safeParse({
      threadId: crypto.randomUUID(),
      message: "Find coffee spots near downtown.",
    });
    expect(result.success).toBe(true);
  });
});
