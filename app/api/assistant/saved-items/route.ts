import { requireProfile } from "@/lib/auth/session";
import { listSavedItems, saveAssistantItem } from "@/lib/assistant/service";
import { withApi } from "@/lib/http";
import { parseJson } from "@/lib/request";
import { saveItemSchema } from "@/lib/validation";

export async function GET() {
  return withApi(async () => {
    const profile = await requireProfile();
    const items = await listSavedItems(profile.id);
    return { items };
  });
}

export async function POST(request: Request) {
  return withApi(async () => {
    const profile = await requireProfile();
    const body = await parseJson(request, saveItemSchema);
    const item = await saveAssistantItem(profile.id, body);
    return { item };
  });
}
