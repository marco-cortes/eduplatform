import { api, ApiError } from "./api";
import type {
  EnrollmentListItem,
  EnrollmentDetail,
  CreateCheckoutInput,
  ValidateCouponResult,
} from "@/types/enrollment";

export const enrollmentService = {
  async validateCoupon(
    code: string,
    courseId: string,
    amount: number
  ): Promise<ValidateCouponResult> {
    const res = await api.post<{
      success: boolean;
      data: ValidateCouponResult;
    }>("/enrollments/validate-coupon", { code, courseId, amount });
    return res.data ?? { valid: false };
  },

  async checkEnrollment(courseId: string): Promise<{ enrolled: boolean; enrollmentId?: string }> {
    const res = await api.get<{ success: boolean; data: { enrolled: boolean; enrollmentId?: string } }>(
      `/enrollments/check?courseId=${encodeURIComponent(courseId)}`
    );
    return {
      enrolled: res.data?.enrolled ?? false,
      enrollmentId: res.data?.enrollmentId,
    };
  },

  async createCheckout(input: CreateCheckoutInput) {
    const res = await api.post<{
      success: boolean;
      data: { checkoutUrl: string | null; sessionId: string };
    }>("/enrollments/checkout", {
      courseId: input.courseId,
      couponCode: input.couponCode || undefined,
      billingInfo: input.billingInfo,
    });
    if (!res.data?.checkoutUrl) {
      throw new ApiError("Checkout URL not available", undefined, 500);
    }
    return res.data;
  },

  async enrollFree(courseId: string) {
    const res = await api.post<{
      success: boolean;
      data: { enrollmentId: string };
    }>("/enrollments/enroll-free", { courseId });
    return res.data;
  },

  async getMyCourses(): Promise<EnrollmentListItem[]> {
    const res = await api.get<{
      success: boolean;
      data: { enrollments: EnrollmentListItem[] };
    }>("/enrollments/my-courses");
    return res.data?.enrollments ?? [];
  },

  async confirmSession(sessionId: string): Promise<{ created: boolean }> {
    const res = await api.post<{ success: boolean; data: { created: boolean } }>(
      "/enrollments/confirm-session",
      { sessionId }
    );
    return res.data ?? { created: false };
  },

  async getEnrollment(enrollmentId: string): Promise<EnrollmentDetail | null> {
    const res = await api.get<{ success: boolean; data: EnrollmentDetail }>(
      `/enrollments/my-courses/${enrollmentId}`
    );
    return res.data ?? null;
  },

  async requestRefund(enrollmentId: string): Promise<void> {
    await api.post(`/enrollments/my-courses/${enrollmentId}/refund`);
  },
};
