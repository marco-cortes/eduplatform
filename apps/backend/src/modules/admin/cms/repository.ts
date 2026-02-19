import { eq, desc, sql } from "drizzle-orm";
import type { DrizzleDB } from "../../../db";
import { cmsPages } from "../../../db/schema";

export class AdminCmsRepository {
  constructor(private db: DrizzleDB) {}

  async list(limit: number, offset: number) {
    return this.db
      .select()
      .from(cmsPages)
      .orderBy(desc(cmsPages.updatedAt))
      .limit(limit)
      .offset(offset);
  }

  async count() {
    const [row] = await this.db
      .select({ count: sql<number>`COUNT(*)` })
      .from(cmsPages);
    return Number(row?.count ?? 0);
  }

  async findBySlug(slug: string, publishedOnly = false) {
    const conditions = publishedOnly ? eq(cmsPages.published, true) : undefined;
    const [row] = await this.db
      .select()
      .from(cmsPages)
      .where(eq(cmsPages.slug, slug))
      .limit(1);
    if (!row || (publishedOnly && !row.published)) return null;
    return row;
  }

  async findById(id: string) {
    const [row] = await this.db
      .select()
      .from(cmsPages)
      .where(eq(cmsPages.id, id))
      .limit(1);
    return row ?? null;
  }

  async create(data: {
    id: string;
    slug: string;
    title: string;
    content: string;
    metaDescription?: string;
    published?: boolean;
    createdBy?: string;
  }) {
    await this.db.insert(cmsPages).values({
      id: data.id,
      slug: data.slug,
      title: data.title,
      content: data.content,
      metaDescription: data.metaDescription ?? null,
      published: data.published ?? false,
      createdBy: data.createdBy ?? null,
    });
  }

  async update(
    id: string,
    data: Partial<{
      slug: string;
      title: string;
      content: string;
      metaDescription: string;
      published: boolean;
      updatedBy: string;
    }>
  ) {
    await this.db
      .update(cmsPages)
      .set({ ...data, updatedAt: new Date().toISOString() })
      .where(eq(cmsPages.id, id));
  }

  async delete(id: string) {
    await this.db.delete(cmsPages).where(eq(cmsPages.id, id));
  }
}
