import { and, asc, eq } from "drizzle-orm";

import {
  assistantMessages,
  assistantThreads,
  savedItems,
  userProviderSettings,
} from "@/db/schema";
import { db } from "@/lib/db/client";
import { AppError } from "@/lib/errors";
import { getProvider } from "@/lib/llm/registry";
import { checkRateLimit } from "@/lib/rate-limit";

export async function getUserProviderSettings(profileId: string) {
  const [settings] = await db
    .select()
    .from(userProviderSettings)
    .where(eq(userProviderSettings.profileId, profileId))
    .limit(1);

  return settings ?? { provider: "openai", model: "gpt-4.1-mini" };
}

export async function createThread(profileId: string, title: string) {
  const [thread] = await db
    .insert(assistantThreads)
    .values({
      profileId,
      title,
    })
    .returning();

  return thread;
}

export async function listThreads(profileId: string) {
  return db
    .select()
    .from(assistantThreads)
    .where(eq(assistantThreads.profileId, profileId))
    .orderBy(asc(assistantThreads.createdAt));
}

export async function renameThread(profileId: string, threadId: string, title: string) {
  const [thread] = await db
    .update(assistantThreads)
    .set({ title, updatedAt: new Date() })
    .where(and(eq(assistantThreads.id, threadId), eq(assistantThreads.profileId, profileId)))
    .returning();

  if (!thread) {
    throw new AppError("Thread not found.", { code: "NOT_FOUND", status: 404 });
  }

  return thread;
}

export async function listMessages(profileId: string, threadId: string) {
  const [thread] = await db
    .select()
    .from(assistantThreads)
    .where(and(eq(assistantThreads.id, threadId), eq(assistantThreads.profileId, profileId)))
    .limit(1);

  if (!thread) {
    throw new AppError("Thread not found.", { code: "NOT_FOUND", status: 404 });
  }

  return db
    .select()
    .from(assistantMessages)
    .where(eq(assistantMessages.threadId, threadId))
    .orderBy(asc(assistantMessages.createdAt));
}

export async function sendAssistantMessage(profileId: string, input: { threadId: string; message: string }) {
  const limiter = checkRateLimit(`assistant:${profileId}`, 20, 60_000);
  if (!limiter.ok) {
    throw new AppError("Too many assistant requests. Try again shortly.", {
      code: "RATE_LIMITED",
      status: 429,
      details: { retryAfterMs: limiter.retryAfterMs },
    });
  }

  const [thread] = await db
    .select()
    .from(assistantThreads)
    .where(and(eq(assistantThreads.id, input.threadId), eq(assistantThreads.profileId, profileId)))
    .limit(1);

  if (!thread) {
    throw new AppError("Thread not found.", { code: "NOT_FOUND", status: 404 });
  }

  const settings = await getUserProviderSettings(profileId);
  const provider = getProvider(settings.provider);

  const userMessage = await db
    .insert(assistantMessages)
    .values({
      threadId: input.threadId,
      role: "user",
      content: input.message,
      provider: settings.provider,
      model: settings.model,
    })
    .returning()
    .then((rows) => rows[0]);

  const response = await provider.structuredSearch({
    model: settings.model,
    message: input.message,
  });

  const assistantText = `${response.result.summary}\n\n${response.result.places
    .map((place) => `- ${place.name}${place.address ? ` (${place.address})` : ""}`)
    .join("\n")}\n${response.result.links.map((link) => `- ${link.title}: ${link.url}`).join("\n")}`.trim();

  const assistantMessage = await db
    .insert(assistantMessages)
    .values({
      threadId: input.threadId,
      role: "assistant",
      content: assistantText,
      normalizedPayload: response.result,
      provider: settings.provider,
      model: settings.model,
      requestId: response.requestId,
    })
    .returning()
    .then((rows) => rows[0]);

  return { userMessage, assistantMessage, normalized: response.result };
}

export async function recommend(profileId: string, message: string) {
  const limiter = checkRateLimit(`assistant:${profileId}`, 20, 60_000);
  if (!limiter.ok) {
    throw new AppError("Too many assistant requests. Try again shortly.", {
      code: "RATE_LIMITED",
      status: 429,
      details: { retryAfterMs: limiter.retryAfterMs },
    });
  }

  const settings = await getUserProviderSettings(profileId);
  const provider = getProvider(settings.provider);
  const response = await provider.structuredSearch({
    model: settings.model,
    message,
  });

  return {
    provider: settings.provider,
    model: settings.model,
    requestId: response.requestId,
    result: response.result,
  };
}

export async function saveAssistantItem(
  profileId: string,
  input: {
    threadId?: string;
    type: "place" | "link";
    title: string;
    url?: string | null;
    address?: string | null;
    notes?: string | null;
    payload: Record<string, unknown>;
  },
) {
  const item = await db
    .insert(savedItems)
    .values({
      profileId,
      sourceThreadId: input.threadId ?? null,
      type: input.type,
      title: input.title,
      url: input.url ?? null,
      address: input.address ?? null,
      notes: input.notes ?? null,
      payload: input.payload,
    })
    .returning()
    .then((rows) => rows[0]);

  return item;
}

export async function listSavedItems(profileId: string) {
  return db
    .select()
    .from(savedItems)
    .where(eq(savedItems.profileId, profileId))
    .orderBy(asc(savedItems.createdAt));
}
