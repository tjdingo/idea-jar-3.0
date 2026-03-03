import { z } from "zod";

export const profileUpdateSchema = z.object({
  displayName: z.string().trim().min(1).max(120),
  homeLocation: z.string().trim().max(500).optional().nullable(),
});

export const createJarSchema = z.object({
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(1000).optional().nullable(),
});

export const updateJarSchema = createJarSchema.partial();

export const createIdeaSchema = z.object({
  jarId: z.uuid(),
  title: z.string().trim().min(1).max(180),
  category: z.string().trim().max(80).optional().nullable(),
  location: z.string().trim().max(500).optional().nullable(),
  notes: z.string().trim().max(2000).optional().nullable(),
});

export const updateIdeaSchema = createIdeaSchema.omit({ jarId: true }).partial();

export const createEventSchema = z.object({
  jarId: z.uuid(),
  ideaIds: z.array(z.uuid()).min(1),
  title: z.string().trim().min(1).max(180),
  scheduledFor: z.iso.datetime(),
});

export const completeEventSchema = z.object({
  rating: z.number().int().min(1).max(5),
  completionNotes: z.string().trim().max(2000).optional().nullable(),
  archiveAsMemory: z.boolean(),
});

export const createThreadSchema = z.object({
  title: z.string().trim().min(1).max(180),
});

export const renameThreadSchema = createThreadSchema;

export const sendAssistantMessageSchema = z.object({
  threadId: z.uuid(),
  message: z.string().trim().min(1).max(4000),
});

export const saveItemSchema = z.object({
  threadId: z.uuid().optional(),
  type: z.enum(["place", "link"]),
  title: z.string().trim().min(1).max(240),
  url: z.string().url().optional().nullable(),
  address: z.string().trim().max(500).optional().nullable(),
  notes: z.string().trim().max(1000).optional().nullable(),
  payload: z.record(z.string(), z.unknown()),
});
