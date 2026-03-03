import { z } from "zod";

import { requireProfile } from "@/lib/auth/session";
import { withApi } from "@/lib/http";
import { joinJarByToken } from "@/lib/jars/service";
import { parseJson } from "@/lib/request";

const joinSchema = z.object({
  token: z.string().trim().min(4),
});

export async function POST(request: Request) {
  return withApi(async () => {
    const profile = await requireProfile();
    const body = await parseJson(request, joinSchema);
    const jar = await joinJarByToken(profile.id, body.token);
    return { jar };
  });
}
