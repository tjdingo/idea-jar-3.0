import { requireProfile } from "@/lib/auth/session";
import { withApi } from "@/lib/http";
import { deleteIdea, updateIdea } from "@/lib/jars/service";
import { parseJson } from "@/lib/request";
import { updateIdeaSchema } from "@/lib/validation";

type Params = {
  params: Promise<{ ideaId: string }>;
};

export async function PATCH(request: Request, { params }: Params) {
  return withApi(async () => {
    const profile = await requireProfile();
    const { ideaId } = await params;
    const body = await parseJson(request, updateIdeaSchema);
    const idea = await updateIdea(profile.id, ideaId, body);
    return { idea };
  });
}

export async function DELETE(_: Request, { params }: Params) {
  return withApi(async () => {
    const profile = await requireProfile();
    const { ideaId } = await params;
    await deleteIdea(profile.id, ideaId);
    return { success: true };
  });
}
