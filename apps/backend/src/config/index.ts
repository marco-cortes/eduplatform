/** Cloudflare Workers bindings and environment variables */
export interface Env {
  DB: D1Database;
  KV: KVNamespace;
  MEDIA_BUCKET: R2Bucket;
  ENVIRONMENT?: string;
  JWT_SECRET: string;
  RESEND_API_KEY?: string;
  APP_URL?: string;
  API_URL?: string;
  CORS_ORIGINS?: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  FACEBOOK_APP_ID?: string;
  FACEBOOK_APP_SECRET?: string;
  STRIPE_SECRET_KEY?: string;
  STRIPE_WEBHOOK_SECRET?: string;
  /** Instructor revenue share (0-1). Default 0.7 = 70% to instructor, 30% platform. */
  INSTRUCTOR_REVENUE_SHARE?: string;
}
