import { requireProfile } from "@/lib/auth/session";
import { withApi } from "@/lib/http";
import { listJarMembers } from "@/lib/jars/service";

type Params = {
  params: Promise<{ jarId: string }>;
};

export async function GET(_: Request, { params }: Params) {
  return withApi(async () => {
    const profile = await requireProfile();
    const { jarId } = await params;
    const members = await listJarMembers(profile.id, jarId);
    return { members };
  });
}
