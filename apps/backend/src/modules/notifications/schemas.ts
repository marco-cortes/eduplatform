import { z } from "zod";

const MAX_TITLE_LENGTH = 500;
const MAX_BODY_LENGTH = 2000;
const MAX_METADATA_LENGTH = 5000;

const notificationTypeEnum = z.enum([
  "purchase_success",
  "new_announcement",
  "new_review",
  "new_comment",
  "comment_reply",
  "new_course_from_followed_instructor",
  "course_approved",
  "course_requested",
  "instructor_request",
  "instructor_rating",
  "course_completed",
  "course_updated",
]);

export const createNotificationSchema = z.object({
  userId: z.string().min(1, "User ID required").max(100),
  type: notificationTypeEnum,
  title: z
    .string()
    .min(1, "Title required")
    .max(MAX_TITLE_LENGTH)
    .transform((s) => s.trim()),
  body: z
    .string()
    .max(MAX_BODY_LENGTH)
    .optional()
    .transform((s) => (s ? s.trim() : null)),
  metadata: z
    .record(z.unknown())
    .optional()
    .transform((m) => (m ? JSON.stringify(m) : null)),
});

export const markReadSchema = z.object({
  read: z.boolean(),
});

export const listNotificationsQuerySchema = z.object({
  page: z.preprocess(
    (v) => (v === undefined ? 1 : Math.max(1, parseInt(String(v), 10) || 1)),
    z.number().int().min(1)
  ),
  limit: z.preprocess(
    (v) => {
      const n = v === undefined ? 20 : parseInt(String(v), 10);
      return Math.min(50, Math.max(1, isNaN(n) ? 20 : n));
    },
    z.number().int().min(1).max(50)
  ),
  unreadOnly: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => v === "true"),
});
