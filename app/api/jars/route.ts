import { requireProfile } from "@/lib/auth/session";
import { withApi } from "@/lib/http";
import { createJar, listJars } from "@/lib/jars/service";
import { parseJson } from "@/lib/request";
import { createJarSchema } from "@/lib/validation";

export async function GET() {
  return withApi(async () => {
    const profile = await requireProfile();
    const jars = await listJars(profile.id);
    return { jars };
  });
}

export async function POST(request: Request) {
  return withApi(async () => {
    const profile = await requireProfile();
    const body = await parseJson(request, createJarSchema);
    const jar = await createJar(profile.id, body);
    return { jar };
  });
}
