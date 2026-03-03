import { requireProfile } from "@/lib/auth/session";
import { renameThread } from "@/lib/assistant/service";
import { withApi } from "@/lib/http";
import { parseJson } from "@/lib/request";
import { renameThreadSchema } from "@/lib/validation";

type Params = {
  params: Promise<{ threadId: string }>;
};

export async function PATCH(request: Request, { params }: Params) {
  return withApi(async () => {
    const profile = await requireProfile();
    const { threadId } = await params;
    const body = await parseJson(request, renameThreadSchema);
    const thread = await renameThread(profile.id, threadId, body.title);
    return { thread };
  });
}
