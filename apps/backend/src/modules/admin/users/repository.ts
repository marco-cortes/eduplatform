import { eq, sql, like, or, desc, and } from "drizzle-orm";
import type { DrizzleDB } from "../../../db";
import { users, userProfiles } from "../../../db/schema";

export type UserWithProfile = {
  id: string;
  email: string;
  role: string;
  status: string | null;
  createdAt: string;
  displayName: string | null;
};

export class AdminUsersRepository {
  constructor(private db: DrizzleDB) {}

  async listUsers(opts: {
    page: number;
    limit: number;
    search?: string;
    role?: string;
    status?: string;
  }) {
    const conditions = [];
    if (opts.search) {
      conditions.push(like(users.email, `%${opts.search}%`));
    }
    if (opts.role) conditions.push(eq(users.role, opts.role));
    if (opts.status) conditions.push(eq(users.status ?? "active", opts.status));

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const offset = (opts.page - 1) * opts.limit;

    const baseQuery = this.db
      .select({
        id: users.id,
        email: users.email,
        role: users.role,
        status: users.status,
        createdAt: users.createdAt,
        displayName: userProfiles.displayName,
      })
      .from(users)
      .leftJoin(userProfiles, eq(users.id, userProfiles.userId))
      .orderBy(desc(users.createdAt));

    const list = whereClause
      ? await baseQuery.where(whereClause).limit(opts.limit).offset(offset)
      : await baseQuery.limit(opts.limit).offset(offset);

    const countQuery = this.db
      .select({ count: sql<number>`COUNT(*)` })
      .from(users)
      .leftJoin(userProfiles, eq(users.id, userProfiles.userId));
    const [countRow] = whereClause
      ? await countQuery.where(whereClause)
      : await countQuery;

    return { list, total: Number(countRow?.count ?? 0) };
  }

  async findById(id: string) {
    const [row] = await this.db
      .select({
        id: users.id,
        email: users.email,
        role: users.role,
        status: users.status,
        createdAt: users.createdAt,
        displayName: userProfiles.displayName,
      })
      .from(users)
      .leftJoin(userProfiles, eq(users.id, userProfiles.userId))
      .where(eq(users.id, id))
      .limit(1);
    return row ?? null;
  }

  async suspendUser(userId: string) {
    await this.db
      .update(users)
      .set({ status: "suspended", updatedAt: new Date().toISOString() })
      .where(eq(users.id, userId));
  }

  async unsuspendUser(userId: string) {
    await this.db
      .update(users)
      .set({ status: "active", updatedAt: new Date().toISOString() })
      .where(eq(users.id, userId));
  }
}
