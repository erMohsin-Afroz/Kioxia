
import { z } from "zod";
import { mobileSchema } from "./common.schema.js";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .max(254, "Email address is too long."),
  password: z
    .string()
    .min(1, "Password is required.")
    .max(128, "Password is too long."),
});

export const verifyLoginOtpSchema = z.object({
  loginChallengeToken: z.string().min(20),
  otp: z.string().regex(/^\d{6}$/, "Enter a valid 6-digit OTP."),
  deviceName: z.string().trim().max(100).optional(),
});

export const resendLoginOtpSchema = z.object({
  loginChallengeToken: z.string().min(20),
});

export const resumeRegistrationSchema = z.object({
  mobile: mobileSchema,
  password: z.string().min(1).max(128),
});


import { normalizeEmail } from "./common.schema.js";

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .transform(normalizeEmail),
});

export const verifyPasswordResetOtpSchema = z.object({
  resetChallengeToken: z.string().min(1),
  otp: z.string().regex(/^\d{6}$/, "OTP must be 6 digits."),
});

export const resetPasswordSchema = z
  .object({
    resetToken: z.string().min(1),
    newPassword: z
      .string()
      .min(8, "Password must contain at least 8 characters.")
      .max(128, "Password cannot exceed 128 characters."),
    confirmPassword: z.string(),
  })
  .refine(
    (data) => data.newPassword === data.confirmPassword,
    {
      message: "Passwords do not match.",
      path: ["confirmPassword"],
    },
  );