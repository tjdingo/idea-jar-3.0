import { requireProfile } from "@/lib/auth/session";
import { listMessages } from "@/lib/assistant/service";
import { withApi } from "@/lib/http";

type Params = {
  params: Promise<{ threadId: string }>;
};

export async function GET(_: Request, { params }: Params) {
  return withApi(async () => {
    const profile = await requireProfile();
    const { threadId } = await params;
    const messages = await listMessages(profile.id, threadId);
    return { messages };
  });
}
