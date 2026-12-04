
import { z } from "zod";

import {
  nameSchema,
  mobileSchema,
  emailSchema,
  ageSchema,
  dateOfBirthSchema,
  genderSchema,
  calculateAge,
} from "./common.schema.js";

export const personalDetailsSchema = z
  .object({
    name: nameSchema,
    mobile: mobileSchema,
    email: emailSchema,
    password: z
      .string()
      .min(12, "Password must contain at least 12 characters.")
      .max(128, "Password cannot exceed 128 characters.")
      .regex(/[a-z]/, "Password must contain a lowercase letter.")
      .regex(/[A-Z]/, "Password must contain an uppercase letter.")
      .regex(/[0-9]/, "Password must contain a number.")
      .regex(/[^A-Za-z0-9]/, "Password must contain a special character."),
    age: ageSchema,
    dateOfBirth: dateOfBirthSchema,
    gender: genderSchema,
    role: z.enum(["USER", "ADMIN"], {
  message: "Please select USER or ADMIN.",
}),
    adminBootstrapSecret: z.string().optional(),
    invitationToken: z.string().min(32).optional(),
  })
  .superRefine((data, ctx) => {
    const calculatedAge = calculateAge(data.dateOfBirth);

    if (calculatedAge < 1 || calculatedAge > 120) {
      ctx.addIssue({
        code: "custom",
        path: ["dateOfBirth"],
        message: "Please enter a valid date of birth.",
      });
    } else if (data.age !== calculatedAge) {
      ctx.addIssue({
        code: "custom",
        path: ["age"],
        message: "Age does not match the date of birth.",
      });
    }

    if (data.role === "USER" && (data.adminBootstrapSecret || data.invitationToken)) {
      ctx.addIssue({
        code: "custom",
        path: ["role"],
        message: "Admin authorization details are not allowed for USER registration.",
      });
    }

    if (data.role === "ADMIN" && !data.adminBootstrapSecret && !data.invitationToken) {
      ctx.addIssue({
        code: "custom",
        path: ["invitationToken"],
        message: "An admin bootstrap secret or invitation token is required.",
      });
    }

    if (data.role === "ADMIN" && data.adminBootstrapSecret && data.invitationToken) {
      ctx.addIssue({
        code: "custom",
        path: ["invitationToken"],
        message: "Use either the bootstrap secret or invitation token, not both.",
      });
    }
  });

export const verifyRegistrationOtpSchema = z.object({
  otp: z.string().regex(/^\d{6}$/, "Enter a valid 6-digit OTP."),
});

export const addressSchema = z.object({
  addressLine1: z.string().trim().min(3).max(200),
  addressLine2: z.string().trim().max(200).optional(),
  landmark: z.string().trim().max(150).optional(),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(100),
  postalCode: z
    .string()
    .trim()
    .min(3)
    .max(15)
    .regex(/^[A-Za-z0-9][A-Za-z0-9 -]*[A-Za-z0-9]$/, "Enter a valid postal code."),
  country: z.string().trim().min(2).max(100),
});
