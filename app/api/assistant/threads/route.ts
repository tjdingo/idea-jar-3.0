import { requireProfile } from "@/lib/auth/session";
import { createThread, listThreads } from "@/lib/assistant/service";
import { withApi } from "@/lib/http";
import { parseJson } from "@/lib/request";
import { createThreadSchema } from "@/lib/validation";

export async function GET() {
  return withApi(async () => {
    const profile = await requireProfile();
    const threads = await listThreads(profile.id);
    return { threads };
  });
}

export async function POST(request: Request) {
  return withApi(async () => {
    const profile = await requireProfile();
    const body = await parseJson(request, createThreadSchema);
    const thread = await createThread(profile.id, body.title);
    return { thread };
  });
}
