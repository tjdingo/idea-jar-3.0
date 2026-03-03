export type UploadedPhoto = {
  path: string;
  url: string;
  contentType: string;
  sizeBytes: number;
};

export interface PhotoStorage {
  upload(input: {
    fileName: string;
    data: Buffer;
    contentType: string;
  }): Promise<UploadedPhoto>;
}
