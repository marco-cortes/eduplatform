import { eq, desc, sql } from "drizzle-orm";
import type { DrizzleDB } from "../../../db";
import { coupons } from "../../../db/schema";

export class AdminCouponsRepository {
  constructor(private db: DrizzleDB) {}

  async list(limit: number, offset: number) {
    return this.db
      .select()
      .from(coupons)
      .orderBy(desc(coupons.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async count() {
    const [row] = await this.db
      .select({ count: sql<number>`COUNT(*)` })
      .from(coupons);
    return Number(row?.count ?? 0);
  }

  async findById(id: string) {
    const [row] = await this.db
      .select()
      .from(coupons)
      .where(eq(coupons.id, id))
      .limit(1);
    return row ?? null;
  }

  async findByCode(code: string) {
    const [row] = await this.db
      .select()
      .from(coupons)
      .where(eq(coupons.code, code))
      .limit(1);
    return row ?? null;
  }

  async create(data: {
    id: string;
    code: string;
    discountType: "percentage" | "fixed";
    discountValue: number;
    currency?: string;
    minPurchase?: number;
    maxUses?: number;
    validFrom?: string;
    validUntil?: string;
  }) {
    await this.db.insert(coupons).values({
      id: data.id,
      code: data.code,
      discountType: data.discountType,
      discountValue: data.discountValue,
      currency: data.currency ?? "usd",
      minPurchase: data.minPurchase ?? 0,
      maxUses: data.maxUses ?? null,
      validFrom: data.validFrom ?? null,
      validUntil: data.validUntil ?? null,
    });
  }

  async update(
    id: string,
    data: Partial<{
      code: string;
      discountType: "percentage" | "fixed";
      discountValue: number;
      minPurchase: number;
      maxUses: number;
      validFrom: string | null;
      validUntil: string | null;
      active: boolean;
    }>
  ) {
    await this.db
      .update(coupons)
      .set({ ...data, updatedAt: new Date().toISOString() })
      .where(eq(coupons.id, id));
  }

  async delete(id: string) {
    await this.db.delete(coupons).where(eq(coupons.id, id));
  }

  async incrementUsesCount(id: string) {
    await this.db
      .update(coupons)
      .set({
        usesCount: sql`COALESCE(${coupons.usesCount}, 0) + 1`,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(coupons.id, id));
  }
}
