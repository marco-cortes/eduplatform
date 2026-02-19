import { api } from "./api";

export type InstructorRating = {
  id: string;
  raterUserId?: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  displayName: string | null;
  avatarUrl: string | null;
};

export type InstructorRankingItem = {
  instructorId: string;
  displayName: string | null;
  avatarUrl: string | null;
  averageRating: number;
  totalRatings: number;
};

export const instructorRatingsService = {
  async rate(instructorId: string, rating: number, comment?: string) {
    const res = await api.post<{
      success: boolean;
      data: { averageRating: number; totalRatings: number; distribution: Record<number, number>; userRating: number };
    }>(`/instructor-ratings/${instructorId}/rate`, { rating, comment });
    return res.data;
  },

  async getRatings(instructorId: string, page = 1, limit = 20) {
    const res = await api.get<{
      success: boolean;
      data: {
        ratings: InstructorRating[];
        aggregate: { averageRating: number; totalRatings: number; distribution: Record<number, number> };
        meta: { page: number; limit: number; total: number; totalPages: number };
      };
    }>(`/instructor-ratings/${instructorId}/ratings?page=${page}&limit=${limit}`);
    return res.data;
  },

  async getMyRating(instructorId: string) {
    const res = await api.get<{
      success: boolean;
      data: { rating: number; comment: string | null } | null;
    }>(`/instructor-ratings/${instructorId}/my-rating`);
    return res.data;
  },

  async deleteRating(instructorId: string) {
    await api.delete(`/instructor-ratings/${instructorId}/my-rating`);
  },

  async getRanking(limit = 20) {
    const res = await api.get<{
      success: boolean;
      data: { instructors: InstructorRankingItem[] };
    }>(`/instructor-ratings/ranking?limit=${limit}`);
    return res.data.instructors;
  },
};
