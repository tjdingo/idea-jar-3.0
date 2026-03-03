import { requireProfile } from "@/lib/auth/session";
import { sendAssistantMessage } from "@/lib/assistant/service";
import { withApi } from "@/lib/http";
import { parseJson } from "@/lib/request";
import { sendAssistantMessageSchema } from "@/lib/validation";

export async function POST(request: Request) {
  return withApi(async () => {
    const profile = await requireProfile();
    const body = await parseJson(request, sendAssistantMessageSchema);
    const response = await sendAssistantMessage(profile.id, body);
    return response;
  });
}
