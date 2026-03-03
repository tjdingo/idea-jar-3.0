import { eq } from "drizzle-orm";

import { db } from "@/lib/db/client";
import { profiles, userProviderSettings } from "@/db/schema";
import { debugLog } from "@/lib/debug-instrumentation";

export async function getProfileByClerkUserId(clerkUserId: string) {
  // #region agent log
  debugLog({
    runId: "run-1",
    hypothesisId: "H4",
    location: "lib/db/repositories/profiles.ts:getProfileByClerkUserId:start",
    message: "Looking up profile by Clerk user id",
    data: {
      hasClerkUserId: Boolean(clerkUserId),
    },
  });
  // #endregion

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
  // #region agent log
  debugLog({
    runId: "run-1",
    hypothesisId: "H4",
    location: "lib/db/repositories/profiles.ts:upsertProfile:existing_check",
    message: "Existing profile lookup completed",
    data: {
      foundExisting: Boolean(existing),
    },
  });
  // #endregion

  if (!existing) {
    // #region agent log
    debugLog({
      runId: "run-1",
      hypothesisId: "H4",
      location: "lib/db/repositories/profiles.ts:upsertProfile:create_profile",
      message: "Creating new profile and provider settings",
      data: {},
    });
    // #endregion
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
