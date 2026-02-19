import { api } from "./api";

export type ApiResponse<T> = {
  success: boolean;
  data: T;
};

export const mediaService = {
  async uploadAvatar(file: File): Promise<{ avatarUrl: string }> {
    const formData = new FormData();
    formData.append("avatar", file);
    const res = await api.post<ApiResponse<{ avatarUrl: string }>>("/media/avatar", formData);
    return (res as ApiResponse<{ avatarUrl: string }>).data;
  },

  async uploadCourseThumbnail(courseId: string, file: File): Promise<{ url: string }> {
    const formData = new FormData();
    formData.append("courseId", courseId);
    formData.append("file", file);
    const res = await api.post<ApiResponse<{ url: string }>>("/media/instructor/course-thumbnail", formData);
    return (res as ApiResponse<{ url: string }>).data;
  },

  async uploadLessonVideo(courseId: string, lessonId: string, file: File): Promise<{ url: string }> {
    const formData = new FormData();
    formData.append("courseId", courseId);
    formData.append("lessonId", lessonId);
    formData.append("file", file);
    const res = await api.post<ApiResponse<{ url: string }>>("/media/instructor/lesson-video", formData);
    return (res as ApiResponse<{ url: string }>).data;
  },

  async uploadLessonResource(
    courseId: string,
    lessonId: string,
    file: File
  ): Promise<{ url: string; fileName: string }> {
    const formData = new FormData();
    formData.append("courseId", courseId);
    formData.append("lessonId", lessonId);
    formData.append("file", file);
    const res = await api.post<ApiResponse<{ url: string; fileName: string }>>(
      "/media/instructor/lesson-resource",
      formData
    );
    return (res as ApiResponse<{ url: string; fileName: string }>).data;
  },
};
