export const NOTIFICATION_TYPES = [
  "purchase_success",
  "new_announcement",
  "new_review",
  "comment_reply",
  "new_course_from_followed_instructor",
  "course_approved",
  "course_requested",
  "instructor_request",
] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export type NotificationMetadata = {
  courseId?: string;
  enrollmentId?: string;
  commentId?: string;
  reviewId?: string;
  instructorId?: string;
  applicationId?: string;
  [key: string]: unknown;
};

export type Notification = {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string | null;
  metadata: NotificationMetadata | null;
  readAt: string | null;
  createdAt: string;
};

export type NotificationListResponse = {
  notifications: Notification[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};
