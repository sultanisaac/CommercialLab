import { put } from "@vercel/blob";

export interface UploadResult {
  url: string;
  previewUrl: string;
  sizeBytes: number;
  provider: "vercel-blob" | "prototype";
}

export interface StorageProvider {
  uploadFile(params: {
    fileName: string;
    contentType: string;
    body?: Buffer | Blob | string;
    fallbackUrl?: string;
    sizeBytes?: number;
  }): Promise<UploadResult>;
}

class VercelBlobStorageProvider implements StorageProvider {
  async uploadFile(params: {
    fileName: string;
    contentType: string;
    body?: Buffer | Blob | string;
    fallbackUrl?: string;
    sizeBytes?: number;
  }): Promise<UploadResult> {
    if (!params.body) {
      return {
        url: params.fallbackUrl || "/images/studioCyclorama.jpg",
        previewUrl: params.fallbackUrl || "/images/studioCyclorama.jpg",
        sizeBytes: params.sizeBytes ?? 4200000,
        provider: "prototype",
      };
    }
    const blob = await put(`galleries/${Date.now()}_${params.fileName}`, params.body, {
      access: "public",
      contentType: params.contentType,
    });
    return {
      url: blob.url,
      previewUrl: blob.url,
      sizeBytes: params.sizeBytes ?? 4200000,
      provider: "vercel-blob",
    };
  }
}

class PrototypeStorageProvider implements StorageProvider {
  async uploadFile(params: {
    fileName: string;
    contentType: string;
    fallbackUrl?: string;
    sizeBytes?: number;
  }): Promise<UploadResult> {
    const lower = params.fileName.toLowerCase();
    let defaultAsset = "/images/studioDaylight.jpg";
    if (lower.endsWith(".wav") || lower.endsWith(".mp3")) {
      defaultAsset = "/audio/podcastSample.wav";
    } else if (lower.endsWith(".mp4") || lower.endsWith(".mov")) {
      defaultAsset = "/images/studioPodcast.jpg";
    } else if (lower.endsWith(".pdf")) {
      defaultAsset = "/images/floorPlan.svg";
    }
    const url = params.fallbackUrl || defaultAsset;
    return {
      url,
      previewUrl: url,
      sizeBytes: params.sizeBytes ?? 5400000,
      provider: "prototype",
    };
  }
}

export function getStorageProvider(): StorageProvider {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    return new VercelBlobStorageProvider();
  }
  return new PrototypeStorageProvider();
}

