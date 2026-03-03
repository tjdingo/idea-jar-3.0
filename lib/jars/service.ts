import { and, asc, eq, inArray } from "drizzle-orm";
import { nanoid } from "nanoid";

import { db } from "@/lib/db/client";
import { eventIdeas, eventPhotos, events, ideas, jarMembers, jars, profiles } from "@/db/schema";
import { AppError } from "@/lib/errors";
import { requireJarMember, requireJarOwner } from "@/lib/authz/jars";

export async function createJar(profileId: string, input: { name: string; description?: string | null }) {
  const inviteToken = nanoid(24);
  const jar = await db.transaction(async (tx) => {
    const [createdJar] = await tx
      .insert(jars)
      .values({
        ownerId: profileId,
        name: input.name,
        description: input.description ?? null,
        inviteToken,
      })
      .returning();

    await tx.insert(jarMembers).values({
      jarId: createdJar.id,
      profileId,
      role: "owner",
    });

    return createdJar;
  });

  return jar;
}

export async function listJars(profileId: string) {
  return db
    .select({
      id: jars.id,
      name: jars.name,
      description: jars.description,
      ownerId: jars.ownerId,
      inviteToken: jars.inviteToken,
      createdAt: jars.createdAt,
      updatedAt: jars.updatedAt,
      role: jarMembers.role,
    })
    .from(jarMembers)
    .innerJoin(jars, eq(jars.id, jarMembers.jarId))
    .where(eq(jarMembers.profileId, profileId))
    .orderBy(asc(jars.createdAt));
}

export async function getJar(profileId: string, jarId: string) {
  await requireJarMember(profileId, jarId);

  const [jar] = await db.select().from(jars).where(eq(jars.id, jarId)).limit(1);
  if (!jar) {
    throw new AppError("Jar not found.", { code: "NOT_FOUND", status: 404 });
  }

  return jar;
}

export async function updateJar(
  profileId: string,
  jarId: string,
  input: { name?: string; description?: string | null },
) {
  await requireJarOwner(profileId, jarId);

  const [jar] = await db
    .update(jars)
    .set({
      name: input.name,
      description: input.description,
      updatedAt: new Date(),
    })
    .where(eq(jars.id, jarId))
    .returning();

  return jar;
}

export async function deleteJar(profileId: string, jarId: string) {
  await requireJarOwner(profileId, jarId);
  await db.delete(jars).where(eq(jars.id, jarId));
}

export async function regenerateInvite(profileId: string, jarId: string) {
  await requireJarOwner(profileId, jarId);

  const [jar] = await db
    .update(jars)
    .set({ inviteToken: nanoid(24), updatedAt: new Date() })
    .where(eq(jars.id, jarId))
    .returning();

  return jar;
}

export async function joinJarByToken(profileId: string, token: string) {
  const [jar] = await db.select().from(jars).where(eq(jars.inviteToken, token)).limit(1);
  if (!jar) {
    throw new AppError("Invite token is invalid.", { code: "NOT_FOUND", status: 404 });
  }

  const [existing] = await db
    .select()
    .from(jarMembers)
    .where(and(eq(jarMembers.jarId, jar.id), eq(jarMembers.profileId, profileId)))
    .limit(1);

  if (!existing) {
    await db.insert(jarMembers).values({
      jarId: jar.id,
      profileId,
      role: "member",
    });
  }

  return jar;
}

export async function listJarMembers(profileId: string, jarId: string) {
  await requireJarMember(profileId, jarId);

  return db
    .select({
      profileId: profiles.id,
      displayName: profiles.displayName,
      email: profiles.email,
      role: jarMembers.role,
      createdAt: jarMembers.createdAt,
    })
    .from(jarMembers)
    .innerJoin(profiles, eq(profiles.id, jarMembers.profileId))
    .where(eq(jarMembers.jarId, jarId))
    .orderBy(asc(jarMembers.createdAt));
}

export async function createIdea(
  profileId: string,
  input: {
    jarId: string;
    title: string;
    category?: string | null;
    location?: string | null;
    notes?: string | null;
  },
) {
  await requireJarMember(profileId, input.jarId);

  const [idea] = await db
    .insert(ideas)
    .values({
      jarId: input.jarId,
      title: input.title,
      category: input.category ?? null,
      location: input.location ?? null,
      notes: input.notes ?? null,
      createdById: profileId,
    })
    .returning();

  return idea;
}

export async function listIdeas(profileId: string, jarId: string) {
  await requireJarMember(profileId, jarId);
  return db.select().from(ideas).where(eq(ideas.jarId, jarId)).orderBy(asc(ideas.createdAt));
}

export async function updateIdea(
  profileId: string,
  ideaId: string,
  input: { title?: string; category?: string | null; location?: string | null; notes?: string | null },
) {
  const [idea] = await db.select().from(ideas).where(eq(ideas.id, ideaId)).limit(1);
  if (!idea) {
    throw new AppError("Idea not found.", { code: "NOT_FOUND", status: 404 });
  }
  await requireJarMember(profileId, idea.jarId);

  const [updated] = await db
    .update(ideas)
    .set({ ...input, updatedAt: new Date() })
    .where(eq(ideas.id, ideaId))
    .returning();

  return updated;
}

export async function deleteIdea(profileId: string, ideaId: string) {
  const [idea] = await db.select().from(ideas).where(eq(ideas.id, ideaId)).limit(1);
  if (!idea) {
    throw new AppError("Idea not found.", { code: "NOT_FOUND", status: 404 });
  }
  await requireJarMember(profileId, idea.jarId);
  await db.delete(ideas).where(eq(ideas.id, ideaId));
}

export async function createEvent(
  profileId: string,
  input: { jarId: string; ideaIds: string[]; title: string; scheduledFor: string },
) {
  await requireJarMember(profileId, input.jarId);

  const selectedIdeas = await db
    .select()
    .from(ideas)
    .where(and(eq(ideas.jarId, input.jarId), inArray(ideas.id, input.ideaIds)));

  if (!selectedIdeas.length) {
    throw new AppError("No ideas were found for this event.", {
      code: "BAD_REQUEST",
      status: 400,
    });
  }

  const event = await db.transaction(async (tx) => {
    const [createdEvent] = await tx
      .insert(events)
      .values({
        jarId: input.jarId,
        title: input.title,
        scheduledFor: new Date(input.scheduledFor),
        createdById: profileId,
      })
      .returning();

    await tx.insert(eventIdeas).values(
      selectedIdeas.map((idea) => ({
        eventId: createdEvent.id,
        ideaId: idea.id,
      })),
    );

    return createdEvent;
  });

  return event;
}

export async function listEvents(profileId: string, jarId: string) {
  await requireJarMember(profileId, jarId);
  return db.select().from(events).where(eq(events.jarId, jarId)).orderBy(asc(events.createdAt));
}

export async function completeEvent(
  profileId: string,
  eventId: string,
  input: { rating: number; completionNotes?: string | null; archiveAsMemory: boolean },
) {
  const [event] = await db.select().from(events).where(eq(events.id, eventId)).limit(1);
  if (!event) {
    throw new AppError("Event not found.", { code: "NOT_FOUND", status: 404 });
  }

  await requireJarMember(profileId, event.jarId);

  const [updated] = await db
    .update(events)
    .set({
      rating: input.rating,
      completionNotes: input.completionNotes ?? null,
      archivedAsMemory: input.archiveAsMemory,
      status: input.archiveAsMemory ? "archived" : "completed",
      updatedAt: new Date(),
    })
    .where(eq(events.id, eventId))
    .returning();

  return updated;
}

export async function addEventPhoto(
  profileId: string,
  input: { eventId: string; blobPath: string; contentType: string; sizeBytes: number },
) {
  const [event] = await db.select().from(events).where(eq(events.id, input.eventId)).limit(1);
  if (!event) {
    throw new AppError("Event not found.", { code: "NOT_FOUND", status: 404 });
  }
  await requireJarMember(profileId, event.jarId);

  const [photo] = await db
    .insert(eventPhotos)
    .values({
      eventId: input.eventId,
      blobPath: input.blobPath,
      contentType: input.contentType,
      sizeBytes: input.sizeBytes,
      uploadedById: profileId,
    })
    .returning();

  return photo;
}

export async function listEventPhotos(profileId: string, eventId: string) {
  const [event] = await db.select().from(events).where(eq(events.id, eventId)).limit(1);
  if (!event) {
    throw new AppError("Event not found.", { code: "NOT_FOUND", status: 404 });
  }
  await requireJarMember(profileId, event.jarId);
  return db.select().from(eventPhotos).where(eq(eventPhotos.eventId, eventId)).orderBy(asc(eventPhotos.createdAt));
}
