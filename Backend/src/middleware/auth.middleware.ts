
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { env } from "../config/env.js";
import { findSessionByTokenHash } from "../repositories/auth.repository.js";
import { AppError } from "../utils/app-error.js";
import { hashToken } from "../utils/token.util.js";

export const SESSION_COOKIE_NAME = "sessionId";
export const TRUSTED_DEVICE_COOKIE_NAME = "trustedDeviceId";

// Keep a separate trusted-device cookie for each account on this browser.
export const getTrustedDeviceCookieName = (userId: string): string =>
  `${TRUSTED_DEVICE_COOKIE_NAME}_${userId}`;

export const sessionCookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/api/v1",
};

export const setSessionCookie = (
  res: Response,
  rawSessionToken: string,
  expiresAt: Date,
): void => {
  res.cookie(SESSION_COOKIE_NAME, rawSessionToken, {
    ...sessionCookieOptions,
    expires: expiresAt,
  });
};

export const clearSessionCookie = (res: Response): void => {
  res.clearCookie(SESSION_COOKIE_NAME, sessionCookieOptions);
};

export const setTrustedDeviceCookie = (
  res: Response,
  userId: string,
  rawToken: string,
  expiresAt: Date,
): void => {
  res.cookie(getTrustedDeviceCookieName(userId), rawToken, {
    ...sessionCookieOptions,
    expires: expiresAt,
  });
};

export const clearTrustedDeviceCookie = (
  res: Response,
  userId: string,
): void => {
  res.clearCookie(
    getTrustedDeviceCookieName(userId),
    sessionCookieOptions,
  );
};

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const rawSessionToken = req.cookies?.[
      SESSION_COOKIE_NAME
    ] as string | undefined;

    if (!rawSessionToken) {
      throw new AppError("Authentication required.", 401);
    }

    const session = await findSessionByTokenHash(
      hashToken(rawSessionToken),
    );

    if (
      !session ||
      session.revokedAt ||
      session.expiresAt <= new Date()
    ) {
      throw new AppError("Session is invalid or expired.", 401);
    }

    const user = session.user;

    if (!user || !["USER", "ADMIN"].includes(user.role)) {
      throw new AppError("Session identity is invalid.", 401);
    }

    if (user.registrationStatus !== "COMPLETED") {
      throw new AppError("User registration is incomplete.", 403);
    }

    res.locals.sessionId = session.id;
    res.locals.userId = user.id;
    res.locals.role = user.role;

    next();
  } catch (error) {
    next(
      error instanceof AppError
        ? error
        : new AppError("Unable to verify session.", 500),
    );
  }
};

export const requireAdmin = (
  _req: Request,
  res: Response,
  next: NextFunction,
): void => {
  if (res.locals.role !== "ADMIN") {
    next(new AppError("Admin access required.", 403));
    return;
  }

  next();
};
