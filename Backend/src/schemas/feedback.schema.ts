import { z } from "zod";

export const feedbackSchema = z.object({
  rating: z
    .number()
    .int("Rating must be a whole number.")
    .min(1, "Please select a rating.")
    .max(5, "Rating cannot be greater than 5."),

  category: z.enum([
    "Event",
    "Venue",
    "Food",
    "Organization",
    "Other",
  ]),

  message: z
    .string()
    .trim()
    .min(10, "Feedback must contain at least 10 characters.")
    .max(1000, "Feedback cannot exceed 1000 characters."),
});

export type FeedbackInput = z.infer<typeof feedbackSchema>;