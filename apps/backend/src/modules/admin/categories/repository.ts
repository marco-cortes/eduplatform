import { eq } from "drizzle-orm";
import type { DrizzleDB } from "../../../db";
import { categories, subcategories } from "../../../db/schema";

export class AdminCategoriesRepository {
  constructor(private db: DrizzleDB) {}

  async listCategories() {
    return this.db.select().from(categories).orderBy(categories.name);
  }

  async listSubcategories(categoryId?: string) {
    if (categoryId) {
      return this.db
        .select()
        .from(subcategories)
        .where(eq(subcategories.categoryId, categoryId))
        .orderBy(subcategories.name);
    }
    return this.db.select().from(subcategories).orderBy(subcategories.name);
  }

  async createCategory(data: { id: string; name: string; slug: string }) {
    await this.db.insert(categories).values(data);
  }

  async updateCategory(id: string, data: { name?: string; slug?: string }) {
    if (Object.keys(data).length > 0) {
      await this.db.update(categories).set(data).where(eq(categories.id, id));
    }
  }

  async deleteCategory(id: string) {
    await this.db.delete(categories).where(eq(categories.id, id));
  }

  async createSubcategory(data: {
    id: string;
    categoryId: string;
    name: string;
    slug: string;
  }) {
    await this.db.insert(subcategories).values(data);
  }

  async updateSubcategory(
    id: string,
    data: Partial<{ name: string; slug: string; categoryId: string }>
  ) {
    if (Object.keys(data).length > 0) {
      await this.db
        .update(subcategories)
        .set(data)
        .where(eq(subcategories.id, id));
    }
  }

  async deleteSubcategory(id: string) {
    await this.db.delete(subcategories).where(eq(subcategories.id, id));
  }
}
