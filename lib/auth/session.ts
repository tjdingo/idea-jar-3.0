import { auth, currentUser } from "@clerk/nextjs/server";

import { AppError } from "@/lib/errors";
import { debugLog } from "@/lib/debug-instrumentation";
import { upsertProfile } from "@/lib/db/repositories/profiles";

export async function requireProfile() {
  const { userId } = await auth();
  // #region agent log
  debugLog({
    runId: "run-1",
    hypothesisId: "H3",
    location: "lib/auth/session.ts:requireProfile:auth",
    message: "Resolved auth session user",
    data: {
      hasUserId: Boolean(userId),
    },
  });
  // #endregion

  if (!userId) {
    throw new AppError("You must be signed in.", {
      code: "UNAUTHORIZED",
      status: 401,
    });
  }

  const user = await currentUser();
  // #region agent log
  debugLog({
    runId: "run-1",
    hypothesisId: "H3",
    location: "lib/auth/session.ts:requireProfile:currentUser",
    message: "Fetched current user from Clerk",
    data: {
      hasUser: Boolean(user),
      hasPrimaryEmail: Boolean(user?.primaryEmailAddress?.emailAddress),
    },
  });
  // #endregion
  if (!user?.primaryEmailAddress?.emailAddress) {
    throw new AppError("Could not resolve user email from auth provider.", {
      code: "UNAUTHORIZED",
      status: 401,
    });
  }

  const profile = await upsertProfile({
    clerkUserId: userId,
    email: user.primaryEmailAddress.emailAddress,
    displayName: user.fullName ?? user.firstName ?? "Idea Jar User",
  });
  // #region agent log
  debugLog({
    runId: "run-1",
    hypothesisId: "H4",
    location: "lib/auth/session.ts:requireProfile:upsert_done",
    message: "Profile upsert completed",
    data: {
      profileId: profile.id,
    },
  });
  // #endregion

  return profile;
}
