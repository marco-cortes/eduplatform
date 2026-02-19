import { z } from "zod";

export const billingInfoSchema = z.object({
  companyName: z.string().max(200).optional(),
  taxId: z.string().max(50).optional(),
  taxIdType: z.enum(["vat", "tax_id", "other"]).optional(),
  addressLine1: z.string().min(1, "Address line 1 is required").max(200),
  addressLine2: z.string().max(200).optional(),
  city: z.string().min(1, "City is required").max(100),
  stateProvince: z.string().max(100).optional(),
  postalCode: z.string().min(1, "Postal code is required").max(20),
  country: z.string().min(2, "Country code required").max(2).toUpperCase(),
});

export type BillingInfoInput = z.infer<typeof billingInfoSchema>;

export const createCheckoutSchema = z.object({
  courseId: z.string().min(1, "Course ID is required").max(100),
  couponCode: z.string().max(50).optional(),
  billingInfo: billingInfoSchema.optional(),
});

export const validateCouponSchema = z.object({
  code: z.string().min(1, "Coupon code is required").max(50),
  courseId: z.string().min(1, "Course ID is required").max(100),
  amount: z.number().min(0, "Amount must be positive"),
});

export type CreateCheckoutInput = z.infer<typeof createCheckoutSchema>;

export const enrollFreeSchema = z.object({
  courseId: z.string().min(1, "Course ID is required").max(100),
});

export type EnrollFreeInput = z.infer<typeof enrollFreeSchema>;
