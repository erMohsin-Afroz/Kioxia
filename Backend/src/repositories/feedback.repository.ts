
import { prisma } from "../config/database.js";
import type { FeedbackInput } from "../schemas/feedback.schema.js";

interface CreateFeedbackInput extends FeedbackInput {
  userId: string;
}

export const createFeedback = async (
  input: CreateFeedbackInput,
) => {
  return prisma.feedback.create({
    data: {
      userId: input.userId,
      rating: input.rating,
      category: input.category,
      message: input.message,
    },
    select: {
      id: true,
      rating: true,
      category: true,
      message: true,
      createdAt: true,
    },
  });
};
