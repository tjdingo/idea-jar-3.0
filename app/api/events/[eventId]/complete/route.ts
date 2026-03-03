import { requireProfile } from "@/lib/auth/session";
import { withApi } from "@/lib/http";
import { completeEvent } from "@/lib/jars/service";
import { parseJson } from "@/lib/request";
import { completeEventSchema } from "@/lib/validation";

type Params = {
  params: Promise<{ eventId: string }>;
};

export async function POST(request: Request, { params }: Params) {
  return withApi(async () => {
    const profile = await requireProfile();
    const body = await parseJson(request, completeEventSchema);
    const { eventId } = await params;
    const event = await completeEvent(profile.id, eventId, body);
    return { event };
  });
}
