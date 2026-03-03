import { put } from "@vercel/blob";
import { nanoid } from "nanoid";

import type { PhotoStorage, UploadedPhoto } from "@/lib/storage/photo-storage";

export class VercelBlobStorage implements PhotoStorage {
  async upload(input: {
    fileName: string;
    data: Buffer;
    contentType: string;
  }): Promise<UploadedPhoto> {
    const sanitized = input.fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = `memory-photos/${Date.now()}-${nanoid(8)}-${sanitized}`;

    const blob = await put(path, input.data, {
      access: "public",
      contentType: input.contentType,
      addRandomSuffix: false,
    });

    return {
      path: blob.pathname,
      url: blob.url,
      contentType: input.contentType,
      sizeBytes: input.data.byteLength,
    };
  }
}

export const photoStorage = new VercelBlobStorage();
