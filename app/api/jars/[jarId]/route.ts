import { requireProfile } from "@/lib/auth/session";
import { withApi } from "@/lib/http";
import { deleteJar, getJar, updateJar } from "@/lib/jars/service";
import { parseJson } from "@/lib/request";
import { updateJarSchema } from "@/lib/validation";

type Params = {
  params: Promise<{ jarId: string }>;
};

export async function GET(_: Request, { params }: Params) {
  return withApi(async () => {
    const profile = await requireProfile();
    const { jarId } = await params;
    const jar = await getJar(profile.id, jarId);
    return { jar };
  });
}

export async function PATCH(request: Request, { params }: Params) {
  return withApi(async () => {
    const profile = await requireProfile();
    const { jarId } = await params;
    const body = await parseJson(request, updateJarSchema);
    const jar = await updateJar(profile.id, jarId, body);
    return { jar };
  });
}

export async function DELETE(_: Request, { params }: Params) {
  return withApi(async () => {
    const profile = await requireProfile();
    const { jarId } = await params;
    await deleteJar(profile.id, jarId);
    return { success: true };
  });
}
