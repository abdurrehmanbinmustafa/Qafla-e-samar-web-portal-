import { z } from "zod";

const name = z.string().trim().min(1).max(80);
const email = z.string().trim().email().max(320).transform((value) => value.toLowerCase());
const password = z.string().min(12).max(128);
const phone = z.string().trim().min(7).max(32).optional();

export const registerSchema = z.object({
  email,
  password,
  firstName: name,
  lastName: name,
  phone,
}).strict();

export const loginSchema = z.object({ email, password }).strict();
export const refreshSchema = z.object({}).strict();
export const verifyEmailSchema = z.object({ token: z.string().min(32).max(512) }).strict();
export const resendVerificationSchema = z.object({ email }).strict();
export const userStatusSchema = z.object({ status: z.enum(["ACTIVE", "INACTIVE", "SUSPENDED", "PENDING_VERIFICATION"]) }).strict();
export const updateProfileSchema = z.object({
  firstName: name,
  lastName: name,
  phone: z.string().trim().max(32).optional().transform((value) => value || null).refine((value) => value === null || value.length >= 7, "Phone number must contain at least 7 characters."),
}).strict();

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
