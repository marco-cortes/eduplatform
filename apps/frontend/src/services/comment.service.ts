import { api } from "./api";

export type Comment = {
  id: string;
  userId: string;
  courseId: string;
  parentId: string | null;
  content: string;
  createdAt: string;
  updatedAt: string;
  displayName?: string | null;
  avatarUrl?: string | null;
  replies?: Comment[];
};

export const commentService = {
  async getComments(courseId: string, page = 1, limit = 20): Promise<{ comments: Comment[] }> {
    const res = await api.get<{ success: boolean; data: { comments: Comment[] } }>(
      `/comments/courses/${courseId}?page=${page}&limit=${limit}`
    );
    return res.data ?? { comments: [] };
  },

  async addComment(courseId: string, content: string, parentId?: string): Promise<Comment> {
    const res = await api.post<{ success: boolean; data: Comment }>(
      `/comments/courses/${courseId}`,
      { content, parentId }
    );
    return res.data!;
  },

  async updateComment(commentId: string, content: string): Promise<Comment> {
    const res = await api.patch<{ success: boolean; data: Comment }>(
      `/comments/${commentId}`,
      { content }
    );
    return res.data!;
  },

  async deleteComment(commentId: string): Promise<void> {
    await api.delete(`/comments/${commentId}`);
  },
};
