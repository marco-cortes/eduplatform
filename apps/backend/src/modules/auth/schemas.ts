import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(8, "Mínimo 8 caracteres").max(100),
  displayName: z.string().min(1).max(100).optional(),
});

export const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "Contraseña requerida"),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1, "Refresh token requerido"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Email inválido"),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, "Token requerido"),
  password: z.string().min(8, "Mínimo 8 caracteres").max(100),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().optional(),
  newPassword: z.string().min(8, "Mínimo 8 caracteres").max(100),
});

export const setPasswordSchema = z.object({
  newPassword: z.string().min(8, "Mínimo 8 caracteres").max(100),
});

export const mfaDisableSchema = z.object({
  currentPassword: z.string().min(1, "Contraseña requerida"),
});

const urlOptionalSchema = z
  .union([z.string().url("URL inválida"), z.literal("")])
  .nullish();

export const updateProfileSchema = z.object({
  displayName: z.string().min(1, "Nombre requerido").max(100).optional(),
  bio: z.string().max(1000).nullish(),
  avatarUrl: urlOptionalSchema,
  headline: z.string().max(120).nullish(),
  websiteUrl: urlOptionalSchema,
  linkedinUrl: urlOptionalSchema,
  twitterUrl: urlOptionalSchema,
  youtubeUrl: urlOptionalSchema,
  expertise: z.string().max(500).nullish(),
  experienceYears: z.number().int().min(0).max(99).nullish(),
  languagesSpoken: z.string().max(200).nullish(),
  phone: z.string().max(50).nullish(),
});

export const verifyEmailSchema = z.object({
  token: z.string().min(1, "Token requerido"),
});

export const mfaVerifySchema = z.object({
  code: z.string().length(6, "Código debe tener 6 dígitos").regex(/^\d+$/, "Solo números"),
});

export const mfaSetupVerifySchema = z.object({
  code: z.string().length(6).regex(/^\d+$/),
});

export const revokeSessionSchema = z.object({
  sessionId: z.string().uuid(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
