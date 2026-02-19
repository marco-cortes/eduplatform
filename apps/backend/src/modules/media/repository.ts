import type { R2Bucket } from "@cloudflare/workers-types";

export class MediaRepository {
  constructor(private bucket: R2Bucket) {}

  async putObject(key: string, body: ReadableStream | ArrayBuffer, options?: { contentType?: string }) {
    await this.bucket.put(key, body, {
      httpMetadata: options?.contentType ? { contentType: options.contentType } : undefined,
    });
  }

  async getObject(key: string) {
    return this.bucket.get(key);
  }

  async deleteObject(key: string): Promise<void> {
    await this.bucket.delete(key);
  }

  async deleteUserAvatar(userId: string): Promise<void> {
    const list = await this.bucket.list({ prefix: `avatars/${userId}/` });
    await Promise.all((list.objects ?? []).map((o) => this.bucket.delete(o.key)));
  }
}
