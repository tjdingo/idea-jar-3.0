import { requireProfile } from "@/lib/auth/session";
import { withApi } from "@/lib/http";
import { regenerateInvite } from "@/lib/jars/service";

type Params = {
  params: Promise<{ jarId: string }>;
};

export async function POST(_: Request, { params }: Params) {
  return withApi(async () => {
    const profile = await requireProfile();
    const { jarId } = await params;
    const jar = await regenerateInvite(profile.id, jarId);
    return { jar };
  });
}
