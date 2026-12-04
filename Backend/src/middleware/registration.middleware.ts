
import type { Request, Response, NextFunction } from "express";

import { findRegistrationUserById } from "../repositories/registration.repository.js";
import { AppError } from "../utils/app-error.js";
import { verifyRegistrationToken } from "../utils/token.util.js";

const getRegistrationUserId = (req: Request): string => {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    throw new AppError("Registration token required.", 401);
  }

  try {
    return verifyRegistrationToken(authorization.slice(7)).sub;
  } catch {
    throw new AppError("Invalid or expired registration token.", 401);
  }
};

export const authenticateRegistrationToken = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  try {
    res.locals.userId = getRegistrationUserId(req);
    next();
  } catch (error) {
    next(error);
  }
};

export const authenticateRegistration = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const userId = getRegistrationUserId(req);
    const user = await findRegistrationUserById(userId);

    if (!user) throw new AppError("Registration user not found.", 404);
    if (user.registrationStatus === "COMPLETED") {
      throw new AppError("Registration is already completed.", 409);
    }
    if (!user.emailVerifiedAt) {
      throw new AppError("Please verify your email before continuing.", 403);
    }

    res.locals.userId = userId;
    res.locals.role = user.role;
    next();
  } catch (error) {
    next(error);
  }
};
