import { requireProfile } from "@/lib/auth/session";
import { AppError } from "@/lib/errors";
import { withApi } from "@/lib/http";
import { addEventPhoto, listEventPhotos } from "@/lib/jars/service";
import { photoStorage } from "@/lib/storage/vercel-blob-storage";

type Params = {
  params: Promise<{ eventId: string }>;
};

export async function GET(_: Request, { params }: Params) {
  return withApi(async () => {
    const profile = await requireProfile();
    const { eventId } = await params;
    const photos = await listEventPhotos(profile.id, eventId);
    return { photos };
  });
}

export async function POST(request: Request, { params }: Params) {
  return withApi(async () => {
    const profile = await requireProfile();
    const { eventId } = await params;

    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      throw new AppError("A photo file is required.", {
        code: "BAD_REQUEST",
        status: 400,
      });
    }

    if (!file.type.startsWith("image/")) {
      throw new AppError("Only image uploads are supported.", {
        code: "BAD_REQUEST",
        status: 400,
      });
    }

    if (file.size > 5 * 1024 * 1024) {
      throw new AppError("Photo exceeds 5MB upload limit.", {
        code: "BAD_REQUEST",
        status: 400,
      });
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const uploaded = await photoStorage.upload({
      fileName: file.name || "memory-photo.jpg",
      contentType: file.type,
      data: bytes,
    });

    const photo = await addEventPhoto(profile.id, {
      eventId,
      blobPath: uploaded.url,
      contentType: uploaded.contentType,
      sizeBytes: uploaded.sizeBytes,
    });

    return { photo };
  });
}
