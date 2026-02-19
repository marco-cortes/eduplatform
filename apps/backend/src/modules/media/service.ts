import { MediaRepository } from "./repository";
import {
  AVATAR_MAX_SIZE_BYTES,
  AVATAR_ALLOWED_TYPES,
  THUMBNAIL_MAX_SIZE_BYTES,
  THUMBNAIL_ALLOWED_TYPES,
  VIDEO_MAX_SIZE_BYTES,
  VIDEO_ALLOWED_TYPES,
  RESOURCE_MAX_SIZE_BYTES,
  BANNER_MAX_SIZE_BYTES,
  BANNER_ALLOWED_TYPES,
  avatarServePathSchema,
} from "./schemas";
import { ValidationError, ForbiddenError } from "../../shared/errors";

const AVATAR_PREFIX = "avatars/";
const COURSES_PREFIX = "courses/";
const BANNERS_PREFIX = "banners/";

export class MediaService {
  constructor(private repo: MediaRepository) {}

  async uploadAvatar(userId: string, file: File, baseUrl: string): Promise<{ avatarUrl: string }> {
    if (!(file instanceof File)) {
      throw new ValidationError("Invalid file");
    }

    if (!AVATAR_ALLOWED_TYPES.includes(file.type as (typeof AVATAR_ALLOWED_TYPES)[number])) {
      throw new ValidationError(
        `Invalid file type. Allowed: ${AVATAR_ALLOWED_TYPES.join(", ")}`
      );
    }

    if (file.size > AVATAR_MAX_SIZE_BYTES) {
      throw new ValidationError(
        `File too large. Maximum size: ${AVATAR_MAX_SIZE_BYTES / 1024 / 1024}MB`
      );
    }

    const ext = this.getExtensionFromMime(file.type);
    const key = `${AVATAR_PREFIX}${userId}/${crypto.randomUUID()}${ext}`;

    const arrayBuffer = await file.arrayBuffer();
    await this.repo.putObject(key, arrayBuffer, { contentType: file.type });

    const avatarUrl = `${baseUrl}/api/media/serve/${key}`;
    return { avatarUrl };
  }

  async serveFile(path: string): Promise<{ body: ReadableStream; contentType: string } | null> {
    const parsed = avatarServePathSchema.safeParse(path);
    if (!parsed.success) {
      throw new ForbiddenError("Invalid path");
    }

    const object = await this.repo.getObject(parsed.data);
    if (!object || !object.body) {
      return null;
    }

    const contentType = object.httpMetadata?.contentType ?? "application/octet-stream";
    return { body: object.body, contentType };
  }

  async deleteUserAvatar(userId: string): Promise<void> {
    await this.repo.deleteUserAvatar(userId);
  }

  async uploadCourseThumbnail(
    instructorId: string,
    courseId: string,
    file: File,
    baseUrl: string
  ): Promise<{ url: string }> {
    if (!(file instanceof File)) throw new ValidationError("Invalid file");
    if (!THUMBNAIL_ALLOWED_TYPES.includes(file.type as (typeof THUMBNAIL_ALLOWED_TYPES)[number])) {
      throw new ValidationError(`Invalid type. Allowed: ${THUMBNAIL_ALLOWED_TYPES.join(", ")}`);
    }
    if (file.size > THUMBNAIL_MAX_SIZE_BYTES) {
      throw new ValidationError(`Max size: ${THUMBNAIL_MAX_SIZE_BYTES / 1024 / 1024}MB`);
    }
    const ext = this.getExtensionFromMime(file.type);
    const key = `${COURSES_PREFIX}${instructorId}/${courseId}/thumb${ext}`;
    await this.repo.putObject(key, await file.arrayBuffer(), { contentType: file.type });
    return { url: `${baseUrl}/api/media/serve/${key}` };
  }

  async uploadLessonVideo(
    instructorId: string,
    courseId: string,
    lessonId: string,
    file: File,
    baseUrl: string
  ): Promise<{ url: string }> {
    if (!(file instanceof File)) throw new ValidationError("Invalid file");
    if (!VIDEO_ALLOWED_TYPES.includes(file.type as (typeof VIDEO_ALLOWED_TYPES)[number])) {
      throw new ValidationError(`Invalid type. Allowed: ${VIDEO_ALLOWED_TYPES.join(", ")}`);
    }
    if (file.size > VIDEO_MAX_SIZE_BYTES) {
      throw new ValidationError(`Max size: ${VIDEO_MAX_SIZE_BYTES / 1024 / 1024}MB`);
    }
    const ext = file.type === "video/webm" ? ".webm" : ".mp4";
    const key = `${COURSES_PREFIX}${instructorId}/${courseId}/lessons/${lessonId}${ext}`;
    await this.repo.putObject(key, await file.arrayBuffer(), { contentType: file.type });
    return { url: `${baseUrl}/api/media/serve/${key}` };
  }

  async uploadBannerImage(file: File, baseUrl: string): Promise<{ url: string }> {
    if (!(file instanceof File)) throw new ValidationError("Invalid file");
    if (!BANNER_ALLOWED_TYPES.includes(file.type as (typeof BANNER_ALLOWED_TYPES)[number])) {
      throw new ValidationError(`Invalid type. Allowed: ${BANNER_ALLOWED_TYPES.join(", ")}`);
    }
    if (file.size > BANNER_MAX_SIZE_BYTES) {
      throw new ValidationError(`Max size: ${BANNER_MAX_SIZE_BYTES / 1024 / 1024}MB`);
    }
    const ext = this.getExtensionFromMime(file.type);
    const key = `${BANNERS_PREFIX}${crypto.randomUUID()}${ext}`;
    await this.repo.putObject(key, await file.arrayBuffer(), { contentType: file.type });
    return { url: `${baseUrl}/api/media/serve/${key}` };
  }

  async uploadLessonResource(
    instructorId: string,
    courseId: string,
    lessonId: string,
    file: File,
    baseUrl: string
  ): Promise<{ url: string; fileName: string }> {
    if (!(file instanceof File)) throw new ValidationError("Invalid file");
    if (file.size > RESOURCE_MAX_SIZE_BYTES) {
      throw new ValidationError(`Max size: ${RESOURCE_MAX_SIZE_BYTES / 1024 / 1024}MB`);
    }
    const ext = file.name.includes(".") ? file.name.slice(file.name.lastIndexOf(".")) : "";
    const key = `${COURSES_PREFIX}${instructorId}/${courseId}/resources/${lessonId}/${crypto.randomUUID()}${ext}`;
    await this.repo.putObject(key, await file.arrayBuffer(), {
      contentType: file.type || "application/octet-stream",
    });
    return {
      url: `${baseUrl}/api/media/serve/${key}`,
      fileName: file.name,
    };
  }

  private getExtensionFromMime(mime: string): string {
    const map: Record<string, string> = {
      "image/jpeg": ".jpg",
      "image/png": ".png",
      "image/webp": ".webp",
    };
    return map[mime] ?? ".bin";
  }
}
