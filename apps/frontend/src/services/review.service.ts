import { api } from "./api";

export type Review = {
  id: string;
  userId: string;
  rating: number;
  reviewText: string | null;
  createdAt: string;
  displayName: string | null;
  avatarUrl?: string | null;
};

export type ReviewsResponse = {
  data: Review[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    avgRating: number | null;
  };
};

export const reviewService = {
  async getReviews(courseId: string, page = 1, limit = 10): Promise<ReviewsResponse> {
    const res = await api.get<{ success: boolean; data: Review[]; meta: ReviewsResponse["meta"] }>(
      `/reviews/courses/${courseId}?page=${page}&limit=${limit}`
    );
    const r = res as { data?: Review[]; meta?: ReviewsResponse["meta"] };
    return {
      data: r.data ?? [],
      meta: r.meta ?? { page: 1, limit: 10, total: 0, totalPages: 0, avgRating: null },
    };
  },

  async getMyReview(courseId: string): Promise<Review | null> {
    const res = await api.get<{ success: boolean; data: Review | null }>(
      `/reviews/courses/${courseId}/me`
    );
    return res.data ?? null;
  },

  async submitReview(courseId: string, rating: number, reviewText?: string): Promise<Review> {
    const res = await api.post<{ success: boolean; data: Review }>(
      `/reviews/courses/${courseId}`,
      { rating, reviewText }
    );
    return res.data!;
  },
};
