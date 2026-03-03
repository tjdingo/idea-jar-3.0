import { eq } from "drizzle-orm";

import { profiles } from "@/db/schema";
import { requireProfile } from "@/lib/auth/session";
import { db } from "@/lib/db/client";
import { AppError } from "@/lib/errors";
import { withApi } from "@/lib/http";
import { parseJson } from "@/lib/request";
import { profileUpdateSchema } from "@/lib/validation";

export async function GET() {
  return withApi(async () => {
    const profile = await requireProfile();
    return { profile };
  });
}

export async function PATCH(request: Request) {
  return withApi(async () => {
    const profile = await requireProfile();
    const body = await parseJson(request, profileUpdateSchema);

    const [updated] = await db
      .update(profiles)
      .set({
        displayName: body.displayName,
        homeLocation: body.homeLocation ?? null,
        updatedAt: new Date(),
      })
      .where(eq(profiles.id, profile.id))
      .returning();

    if (!updated) {
      throw new AppError("Profile not found.", { code: "NOT_FOUND", status: 404 });
    }

    return { profile: updated };
  });
}
