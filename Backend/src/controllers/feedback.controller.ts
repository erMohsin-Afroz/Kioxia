
import type { Request, Response } from "express";

import { feedbackSchema } from "../schemas/feedback.schema.js";
import { createFeedback } from "../repositories/feedback.repository.js";
import { AppError } from "../utils/app-error.js";

export const submitFeedback = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const role = res.locals.role as string | undefined;
  const userId = res.locals.userId as string | undefined;

  if (role !== "USER" || !userId) {
    throw new AppError(
      "Only registered users can submit feedback.",
      403,
    );
  }

  const input = feedbackSchema.parse(req.body);

  const feedback = await createFeedback({
    userId,
    rating: input.rating,
    category: input.category,
    message: input.message,
  });

  res.status(201).json({
    success: true,
    message:
      "Thank you! Your feedback has been submitted successfully.",
    data: { feedback },
  });
};
