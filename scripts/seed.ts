import { db } from "@/lib/db/client";
import { jars, jarMembers, profiles } from "@/db/schema";
import { nanoid } from "nanoid";

async function main() {
  const [profile] = await db
    .insert(profiles)
    .values({
      clerkUserId: `seed_${nanoid(8)}`,
      email: `seed_${nanoid(5)}@example.com`,
      displayName: "Seed User",
    })
    .returning();

  const [jar] = await db
    .insert(jars)
    .values({
      ownerId: profile.id,
      name: "Seed Jar",
      description: "Starter ideas jar",
      inviteToken: nanoid(24),
    })
    .returning();

  await db.insert(jarMembers).values({
    jarId: jar.id,
    profileId: profile.id,
    role: "owner",
  });

  console.info("seed_complete", { profileId: profile.id, jarId: jar.id });
}

main().catch((error) => {
  console.error("seed_failed", error);
  process.exit(1);
});
