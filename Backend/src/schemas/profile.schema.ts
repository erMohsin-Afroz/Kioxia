
import { z } from "zod";

import {
  nameSchema,
  emailSchema,
  ageSchema,
  dateOfBirthSchema,
  genderSchema,
  calculateAge,
} from "./common.schema.js";

export const updateProfileSchema = z
  .object({
    name: nameSchema.optional(),
    email: emailSchema.optional(),
    age: ageSchema.optional(),
    dateOfBirth: dateOfBirthSchema.optional(),
    gender: genderSchema.optional(),
  })
  .superRefine((data, ctx) => {
    if (
      Object.values(data).every((value) => value === undefined)
    ) {
      ctx.addIssue({
        code: "custom",
        message: "At least one profile field is required.",
      });
    }

    if (data.dateOfBirth) {
      const calculatedAge = calculateAge(data.dateOfBirth);

      if (calculatedAge < 1 || calculatedAge > 120) {
        ctx.addIssue({
          code: "custom",
          path: ["dateOfBirth"],
          message: "Please enter a valid date of birth.",
        });
      }

      if (
        data.age !== undefined &&
        data.age !== calculatedAge
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["age"],
          message: "Age does not match the date of birth.",
        });
      }
    }
  });
