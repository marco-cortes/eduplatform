export type EnrollmentListItem = {
  id: string;
  courseId: string;
  status: string;
  amountPaid: number;
  currency: string;
  enrolledAt: string;
  title: string | null;
  thumbnailUrl: string | null;
  instructorName: string | null;
  /** Progress: 0-100 */
  percent?: number;
  completedCount?: number;
  totalLessons?: number;
  isCompleted?: boolean;
};

export type EnrollmentDetail = {
  id: string;
  courseId: string;
  status: string;
  amountPaid: number;
  enrolledAt: string;
  title: string | null;
  description: string | null;
  thumbnailUrl: string | null;
  instructorName: string | null;
  instructorId: string | null;
};

export type BillingInfo = {
  id: string;
  companyName: string | null;
  taxId: string | null;
  taxIdType: string | null;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  stateProvince: string | null;
  postalCode: string;
  country: string;
} | null;

export type CreateCheckoutInput = {
  courseId: string;
  couponCode?: string;
  billingInfo?: BillingInfoInput;
};

export type ValidateCouponResult = {
  valid: boolean;
  message?: string;
  discountedAmount?: number;
  discountLabel?: string;
};

export type BillingInfoInput = {
  companyName?: string;
  taxId?: string;
  taxIdType?: "vat" | "tax_id" | "other";
  addressLine1: string;
  addressLine2?: string;
  city: string;
  stateProvince?: string;
  postalCode: string;
  country: string;
};
