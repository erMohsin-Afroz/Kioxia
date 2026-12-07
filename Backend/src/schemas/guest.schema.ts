
import { z } from "zod";

const mobileSchema = z
  .string()
  .trim()
  .regex(/^[0-9]{10,15}$/, "Enter a valid mobile number.");

const emailSchema = z
  .string()
  .trim()
  .email("Enter a valid email address.")
  .transform((value) => value.toLowerCase());

const guestFields = {
  name: z.string().trim().min(2).max(100),
  mobile: mobileSchema,
  email: emailSchema,
  age: z.coerce.number().int().min(1).max(120),
  dateOfBirth: z.coerce.date(),
  gender: z.string().trim().min(1).max(30),
  addressLine1: z.string().trim().min(1).max(200),
  addressLine2: z.string().trim().max(200).optional().nullable(),
  landmark: z.string().trim().max(200).optional().nullable(),
  city: z.string().trim().min(1).max(100),
  state: z.string().trim().min(1).max(100),
  postalCode: z.string().trim().min(1).max(20),
  country: z.string().trim().min(1).max(100),
};

export const createGuestSchema = z.object(guestFields);

export const updateGuestSchema = z.object({
  name: guestFields.name.optional(),
  mobile: guestFields.mobile.optional(),
  email: guestFields.email.optional(),
  age: guestFields.age.optional(),
  dateOfBirth: guestFields.dateOfBirth.optional(),
  gender: guestFields.gender.optional(),
  addressLine1: guestFields.addressLine1.optional(),
  addressLine2: guestFields.addressLine2,
  landmark: guestFields.landmark,
  city: guestFields.city.optional(),
  state: guestFields.state.optional(),
  postalCode: guestFields.postalCode.optional(),
  country: guestFields.country.optional(),
}).refine((data) => Object.keys(data).length > 0, {
  message: "At least one field is required.",
});

export const importGuestsSchema = z.object({
  csv: z.string().min(1, "CSV content is required."),
});
