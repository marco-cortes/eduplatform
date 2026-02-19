import { eq, asc, and, or, isNull, lte, gte } from "drizzle-orm";
import type { DrizzleDB } from "../../../db";
import { promotionalBanners } from "../../../db/schema";

export class AdminBannersRepository {
  constructor(private db: DrizzleDB) {}

  async list() {
    return this.db
      .select()
      .from(promotionalBanners)
      .orderBy(asc(promotionalBanners.position));
  }

  /** List active banners for public display (respects startAt/endAt) */
  async listActive() {
    const now = new Date().toISOString();
    const rows = await this.db
      .select({
        id: promotionalBanners.id,
        title: promotionalBanners.title,
        subtitle: promotionalBanners.subtitle,
        imageUrl: promotionalBanners.imageUrl,
        linkUrl: promotionalBanners.linkUrl,
        linkText: promotionalBanners.linkText,
        position: promotionalBanners.position,
      })
      .from(promotionalBanners)
      .where(
        and(
          eq(promotionalBanners.active, true),
          or(isNull(promotionalBanners.startAt), lte(promotionalBanners.startAt, now)),
          or(isNull(promotionalBanners.endAt), gte(promotionalBanners.endAt, now))
        )
      )
      .orderBy(asc(promotionalBanners.position));
    return rows;
  }

  async findById(id: string) {
    const [row] = await this.db
      .select()
      .from(promotionalBanners)
      .where(eq(promotionalBanners.id, id))
      .limit(1);
    return row ?? null;
  }

  async create(data: {
    id: string;
    title: string;
    subtitle?: string;
    imageUrl?: string;
    linkUrl?: string;
    linkText?: string;
    position?: number;
    startAt?: string;
    endAt?: string;
  }) {
    await this.db.insert(promotionalBanners).values({
      id: data.id,
      title: data.title,
      subtitle: data.subtitle ?? null,
      imageUrl: data.imageUrl ?? null,
      linkUrl: data.linkUrl ?? null,
      linkText: data.linkText ?? null,
      position: data.position ?? 0,
      startAt: data.startAt ?? null,
      endAt: data.endAt ?? null,
    });
  }

  async update(
    id: string,
    data: Partial<{
      title: string;
      subtitle: string;
      imageUrl: string;
      linkUrl: string;
      linkText: string;
      position: number;
      active: boolean;
      startAt: string | null;
      endAt: string | null;
    }>
  ) {
    await this.db
      .update(promotionalBanners)
      .set({ ...data, updatedAt: new Date().toISOString() })
      .where(eq(promotionalBanners.id, id));
  }

  async delete(id: string) {
    await this.db.delete(promotionalBanners).where(eq(promotionalBanners.id, id));
  }
}
