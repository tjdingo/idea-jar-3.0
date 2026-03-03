import { auth, currentUser } from "@clerk/nextjs/server";

import { AppError } from "@/lib/errors";
import { upsertProfile } from "@/lib/db/repositories/profiles";

export async function requireProfile() {
  const { userId } = await auth();

  if (!userId) {
    throw new AppError("You must be signed in.", {
      code: "UNAUTHORIZED",
      status: 401,
    });
  }

  const user = await currentUser();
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

  return profile;
}
