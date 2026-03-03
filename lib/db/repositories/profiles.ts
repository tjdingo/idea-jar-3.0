import { eq } from "drizzle-orm";

import { db } from "@/lib/db/client";
import { profiles, userProviderSettings } from "@/db/schema";

export async function getProfileByClerkUserId(clerkUserId: string) {
  const [profile] = await db
    .select()
    .from(profiles)
    .where(eq(profiles.clerkUserId, clerkUserId))
    .limit(1);

  return profile ?? null;
}

export async function upsertProfile(input: {
  clerkUserId: string;
  email: string;
  displayName: string;
  homeLocation?: string | null;
}) {
  const existing = await getProfileByClerkUserId(input.clerkUserId);

  if (!existing) {
    const [created] = await db
      .insert(profiles)
      .values({
        clerkUserId: input.clerkUserId,
        email: input.email,
        displayName: input.displayName,
        homeLocation: input.homeLocation ?? null,
      })
      .returning();

    await db.insert(userProviderSettings).values({
      profileId: created.id,
    });

    return created;
  }

  const [updated] = await db
    .update(profiles)
    .set({
      email: input.email,
      displayName: input.displayName,
      homeLocation: input.homeLocation ?? null,
      updatedAt: new Date(),
    })
    .where(eq(profiles.id, existing.id))
    .returning();

  return updated;
}
