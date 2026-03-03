import { z } from "zod";

import { requireProfile } from "@/lib/auth/session";
import { recommend } from "@/lib/assistant/service";
import { withApi } from "@/lib/http";
import { parseJson } from "@/lib/request";

const recommendSchema = z.object({
  message: z.string().trim().min(1).max(4000),
});

export async function POST(request: Request) {
  return withApi(async () => {
    const profile = await requireProfile();
    const body = await parseJson(request, recommendSchema);
    const response = await recommend(profile.id, body.message);
    return response;
  });
}
