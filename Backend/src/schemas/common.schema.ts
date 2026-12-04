import { z } from "zod";

// Name: letters, spaces, dots, apostrophes and hyphens.
export const nameSchema = z
  .string()
  .trim()
  .min(2, "Name must contain at least 2 characters.")
  .max(100, "Name cannot exceed 100 characters.")
  .regex(
    /^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u,
    "Name contains invalid characters.",
  );

// Mobile: allow international prefix, spaces and hyphens.
// Spaces and hyphens are removed before validation.


export const mobileSchema = z
  .string()
  .trim()
  .transform((value) => {
    // Remove spaces and hyphens.
    let mobile = value.replace(/[\s-]/g, "");

    // Remove +91 country code.
    if (mobile.startsWith("+91")) {
      mobile = mobile.slice(3);
    }
    // Remove 91 only when the number has 12 digits.
    else if (mobile.length === 12 && mobile.startsWith("91")) {
      mobile = mobile.slice(2);
    }

    return mobile;
  })
  .pipe(
    z
      .string()
      .regex(
        /^[6-9]\d{9}$/,
        "Enter a valid 10-digit Indian mobile number.",
      )
      .refine(
        (value) => !/^(\d)\1{9}$/.test(value),
        "Repeated digit mobile numbers are not allowed.",
      )
      .refine(
        (value) => {
          const digits = value.split("").map(Number);

          const isIncreasing = digits.every(
            (digit, index) =>
              index === 0 || digit === digits[index - 1] + 1,
          );

          const isDecreasing = digits.every(
            (digit, index) =>
              index === 0 || digit === digits[index - 1] - 1,
          );

          return !isIncreasing && !isDecreasing;
        },
        "Sequential mobile numbers are not allowed.",
      ),
  );




export const normalizeEmail = (email: string): string => {
  const normalized = email.trim().toLowerCase();
  const [localPart, domain] = normalized.split("@");

  if (!localPart || !domain) {
    return normalized;
  }

  // Gmail and Googlemail use the same inbox.
  if (domain === "gmail.com" || domain === "googlemail.com") {
    const canonicalLocalPart = localPart.split("+")[0];

    return `${canonicalLocalPart}@gmail.com`;
  }

  // Other email providers remain unchanged.
  return normalized;
};

export const emailSchema = z
  .string()
  .trim()
  .email("Enter a valid email address.")
  .max(150, "Email cannot exceed 150 characters.")
  .transform(normalizeEmail);


// Accept date values sent by the frontend as YYYY-MM-DD.
export const dateOfBirthSchema = z.coerce
  .date()
  .refine(
    (date) => date.getTime() <= Date.now(),
    "Date of birth cannot be in the future.",
  );

export const ageSchema = z
  .number()
  .int("Age must be a whole number.")
  .min(1, "Age must be at least 1.")
  .max(120, "Age cannot exceed 120.");

export const genderSchema = z.enum(
  ["MALE", "FEMALE", "OTHER"],
  {
    error: "Please select a valid gender.",
  },
);

// Calculate age from date of birth.
export const calculateAge = (dateOfBirth: Date): number => {
  const today = new Date();

  let age = today.getFullYear() - dateOfBirth.getUTCFullYear();

  const birthdayNotReached =
    today.getMonth() < dateOfBirth.getUTCMonth() ||
    (
      today.getMonth() === dateOfBirth.getUTCMonth() &&
      today.getDate() < dateOfBirth.getUTCDate()
    );

  if (birthdayNotReached) {
    age--;
  }

  return age;
};