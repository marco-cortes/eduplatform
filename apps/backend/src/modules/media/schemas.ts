import { z } from "zod";

export const AVATAR_MAX_SIZE_BYTES = 2 * 1024 * 1024; // 2MB
export const AVATAR_ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export const THUMBNAIL_MAX_SIZE_BYTES = 2 * 1024 * 1024; // 2MB
export const THUMBNAIL_ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export const VIDEO_MAX_SIZE_BYTES = 500 * 1024 * 1024; // 500MB
export const VIDEO_ALLOWED_TYPES = ["video/mp4", "video/webm"] as const;

export const RESOURCE_MAX_SIZE_BYTES = 50 * 1024 * 1024; // 50MB

export const BANNER_MAX_SIZE_BYTES = 2 * 1024 * 1024; // 2MB
export const BANNER_ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export const avatarServePathSchema = z.string().refine(
  (path) => {
    if (path.includes("..") || path.startsWith("/")) return false;
    return path.startsWith("avatars/") || path.startsWith("courses/") || path.startsWith("banners/");
  },
  { message: "Invalid path" }
);
