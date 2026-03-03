import { and, eq } from "drizzle-orm";

import { jarMembers, jars } from "@/db/schema";
import { db } from "@/lib/db/client";
import { AppError } from "@/lib/errors";

export async function getJarMembership(profileId: string, jarId: string) {
  const [membership] = await db
    .select({
      jarId: jarMembers.jarId,
      profileId: jarMembers.profileId,
      role: jarMembers.role,
      ownerId: jars.ownerId,
    })
    .from(jarMembers)
    .innerJoin(jars, eq(jars.id, jarMembers.jarId))
    .where(and(eq(jarMembers.profileId, profileId), eq(jarMembers.jarId, jarId)))
    .limit(1);

  return membership ?? null;
}

export async function requireJarMember(profileId: string, jarId: string) {
  const membership = await getJarMembership(profileId, jarId);

  if (!membership) {
    throw new AppError("Jar not found.", { code: "NOT_FOUND", status: 404 });
  }

  return membership;
}

export async function requireJarOwner(profileId: string, jarId: string) {
  const membership = await requireJarMember(profileId, jarId);

  if (membership.role !== "owner") {
    throw new AppError("Only the jar owner can do this.", {
      code: "FORBIDDEN",
      status: 403,
    });
  }

  return membership;
}
