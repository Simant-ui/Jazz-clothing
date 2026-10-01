import path from "path";

export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || "uploads");

export const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
};

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
