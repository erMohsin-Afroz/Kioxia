
import type { Request, Response } from "express";

import {
  findAddressByUserId,
  updateAddressByUserId,
} from "../repositories/address.repository.js";

import { AppError } from "../utils/app-error.js";

const getUserId = (res: Response): string => {
  const userId = res.locals.userId as string | undefined;

  if (!userId) {
    throw new AppError("Authentication required.", 401);
  }

  return userId;
};

export const getMyAddress = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  const userId = getUserId(res);

  const address = await findAddressByUserId(userId);

  if (!address) {
    throw new AppError("Address not found.", 404);
  }

  res.status(200).json({
    success: true,
    data: { address },
  });
};

export const updateMyAddress = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const userId = getUserId(res);

  try {
    const address = await updateAddressByUserId(
      userId,
      req.body,
    );

    res.status(200).json({
      success: true,
      message: "Address updated successfully.",
      data: { address },
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2025"
    ) {
      throw new AppError("Address not found.", 404);
    }

    throw error;
  }
};
