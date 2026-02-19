import { InstructorRatingsRepository } from "./repository";
import { NotFoundError, ForbiddenError } from "../../shared/errors";
import type { DrizzleDB } from "../../db";

export class InstructorRatingsService {
  constructor(private db: DrizzleDB) {}

  private get repo() {
    return new InstructorRatingsRepository(this.db);
  }

  async rateInstructor(
    instructorId: string,
    raterUserId: string,
    data: { rating: number; comment?: string }
  ) {
    if (instructorId === raterUserId) {
      throw new ForbiddenError("Cannot rate yourself");
    }
    const id = crypto.randomUUID();
    await this.repo.upsertRating({
      id,
      raterUserId,
      instructorId,
      rating: data.rating,
      comment: data.comment ?? null,
    });
    const aggregate = await this.repo.getAggregate(instructorId);
    return { ...aggregate, userRating: data.rating };
  }

  async getRatings(instructorId: string, page = 1, limit = 20) {
    const offset = (page - 1) * limit;
    const [ratings, total] = await Promise.all([
      this.repo.listRatings(instructorId, limit, offset),
      this.repo.countRatings(instructorId),
    ]);
    const aggregate = await this.repo.getAggregate(instructorId);
    return {
      ratings,
      aggregate,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getAggregate(instructorId: string) {
    return this.repo.getAggregate(instructorId);
  }

  async getUserRating(instructorId: string, raterUserId: string) {
    return this.repo.getUserRating(raterUserId, instructorId);
  }

  async deleteRating(instructorId: string, raterUserId: string) {
    if (instructorId === raterUserId) {
      throw new ForbiddenError("Cannot delete rating for yourself");
    }
    await this.repo.deleteRating(raterUserId, instructorId);
  }

  async getRanking(limit = 20) {
    return this.repo.getRanking(limit);
  }
}
