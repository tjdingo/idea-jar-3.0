import { z } from "zod";

import { requireProfile } from "@/lib/auth/session";
import { withApi } from "@/lib/http";
import { createEvent, listEvents } from "@/lib/jars/service";
import { parseJson } from "@/lib/request";
import { createEventSchema } from "@/lib/validation";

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
    const events = await listEvents(profile.id, query.jarId);
    return { events };
  });
}

export async function POST(request: Request) {
  return withApi(async () => {
    const profile = await requireProfile();
    const body = await parseJson(request, createEventSchema);
    const event = await createEvent(profile.id, body);
    return { event };
  });
}
