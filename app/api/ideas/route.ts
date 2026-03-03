import { z } from "zod";

import { requireProfile } from "@/lib/auth/session";
import { withApi } from "@/lib/http";
import { createIdea, listIdeas } from "@/lib/jars/service";
import { parseJson } from "@/lib/request";
import { createIdeaSchema } from "@/lib/validation";

const querySchema = z.object({
  jarId: z.uuid(),
});

export async function GET(request: Request) {
  return withApi(async () => {
    const profile = await requireProfile();
    const { searchParams } = new URL(request.url);
    const query = querySchema.parse({
      jarId: searchParams.get("jarId"),
    });
    const ideas = await listIdeas(profile.id, query.jarId);
    return { ideas };
  });
}

export async function POST(request: Request) {
  return withApi(async () => {
    const profile = await requireProfile();
    const body = await parseJson(request, createIdeaSchema);
    const idea = await createIdea(profile.id, body);
    return { idea };
  });
}
