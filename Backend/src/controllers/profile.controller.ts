
import type { Request, Response } from "express";

import {
  findProfileById,
  updateProfileById,
} from "../repositories/profile.repository.js";

import { AppError } from "../utils/app-error.js";

const getUserId = (res: Response): string => {
  const userId = res.locals.userId as string | undefined;

  if (!userId) {
    throw new AppError("Authentication required.", 401);
  }

  return userId;
};

const handleProfileError = (error: unknown): never => {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error
  ) {
    if (error.code === "P2002") {
      throw new AppError(
        "This email is already registered.",
        409,
      );
    }

    if (error.code === "P2025") {
      throw new AppError("User not found.", 404);
    }
  }

  throw error;
};

export const getMyProfile = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  const userId = getUserId(res);

  const user = await findProfileById(userId);

  if (!user) {
    throw new AppError("User not found.", 404);
  }

  res.setHeader("Cache-Control", "no-store");

  res.status(200).json({
    success: true,
    data: { user },
  });
};

export const updateMyProfile = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const userId = getUserId(res);

  try {
    const user = await updateProfileById(
      userId,
      req.body,
    );

    res.setHeader("Cache-Control", "no-store");

    res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      data: { user },
    });
  } catch (error) {
    handleProfileError(error);
  }
};
