
import { z } from "zod";

export const updateAddressSchema = z
  .object({
    addressLine1: z
      .string()
      .trim()
      .min(3, "Address Line 1 must contain at least 3 characters.")
      .max(200)
      .optional(),

    addressLine2: z
      .string()
      .trim()
      .max(200)
      .nullable()
      .optional(),

    landmark: z
      .string()
      .trim()
      .max(150)
      .nullable()
      .optional(),

    city: z
      .string()
      .trim()
      .min(2)
      .max(100)
      .optional(),

    state: z
      .string()
      .trim()
      .min(2)
      .max(100)
      .optional(),

    postalCode: z
      .string()
      .trim()
      .min(3)
      .max(15)
      .regex(
        /^[A-Za-z0-9][A-Za-z0-9 -]*[A-Za-z0-9]$/,
        "Enter a valid postal code.",
      )
      .optional(),

    country: z
      .string()
      .trim()
      .min(2)
      .max(100)
      .optional(),
  })
  .refine(
    (data) =>
      Object.values(data).some(
        (value) => value !== undefined,
      ),
    {
      message: "At least one address field is required.",
    },
  );
