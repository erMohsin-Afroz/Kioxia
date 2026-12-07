
import { z } from "zod";

import {
  nameSchema,
  mobileSchema,
} from "./common.schema.js";

// Validates guest invitation lookup requests.
export const guestRegistrationLookupSchema = z.object({
  name: nameSchema,
  mobile: mobileSchema,
});

// Validates guest registration start requests.
export const guestRegistrationStartSchema = z.object({
  name: nameSchema,
  mobile: mobileSchema,
  password: z
    .string()
    .min(12, "Password must contain at least 12 characters.")
    .max(128, "Password cannot exceed 128 characters.")
    .regex(/[a-z]/, "Password must contain a lowercase letter.")
    .regex(/[A-Z]/, "Password must contain an uppercase letter.")
    .regex(/[0-9]/, "Password must contain a number.")
    .regex(/[^A-Za-z0-9]/, "Password must contain a special character."),
});
