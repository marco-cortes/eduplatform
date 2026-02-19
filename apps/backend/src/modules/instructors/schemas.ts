import { z } from "zod";

const urlOptional = z
  .union([z.string().url("Invalid URL"), z.literal("")])
  .transform((v) => (v === "" ? null : v))
  .optional()
  .nullable();

export const registerInstructorSchema = z.object({
  email: z.string().email("Invalid email").transform((v) => v.toLowerCase().trim()),
  password: z.string().min(8, "Minimum 8 characters").max(100),
  displayName: z.string().min(1, "Display name required").max(100).trim(),
  headline: z.string().min(5, "Headline must be at least 5 characters").max(120).trim(),
  bio: z.string().min(50, "Bio must be at least 50 characters").max(1000).trim(),
  expertise: z.string().min(5, "Expertise required").max(500).trim(),
  experienceYears: z.coerce.number().int().min(0, "Invalid experience").max(70),
  websiteUrl: urlOptional,
  phone: z.string().max(30).trim().nullish().transform((v) => (v === "" ? null : v)),
  linkedinUrl: urlOptional,
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: "You must accept the terms" }),
  }),
});

export const approveInstructorSchema = z.object({
  applicationId: z.string().uuid(),
});

export const rejectInstructorSchema = z.object({
  applicationId: z.string().uuid(),
  reason: z.string().min(1, "Rejection reason required").max(500).trim(),
});

export type RegisterInstructorInput = z.infer<typeof registerInstructorSchema>;
