
import type { Request, Response } from "express";
import argon2 from "argon2";

import { env } from "../config/env.js";

import {
  createSession,
  findUserById,
  findUserByEmail,
  updateUserPassword,
  revokeSessionByTokenHash,
  revokeAllUserSessions,
} from "../repositories/auth.repository.js";

import {
  revokeAllTrustedDevices,
} from "../repositories/trusted-device.repository.js";

import { requestOtp, verifyOtp } from "../services/otp.service.js";

import {
  registerTrustedDevice,
  verifyTrustedDevice,
} from "../services/trusted-device.service.js";

import { AppError } from "../utils/app-error.js";

import {
  generateLoginChallengeToken,
  generateRegistrationToken,
  generateSessionToken,
  hashToken,
  verifyLoginChallengeToken,
  generatePasswordResetChallengeToken,
  verifyPasswordResetChallengeToken,
  generatePasswordResetToken,
  verifyPasswordResetToken,
} from "../utils/token.util.js";

import {
  clearSessionCookie,
  clearTrustedDeviceCookie,
  setSessionCookie,
  setTrustedDeviceCookie,
  getTrustedDeviceCookieName,
} from "../middleware/auth.middleware.js";

import { normalizeEmail } from "../schemas/common.schema.js";

const sessionExpiry = (): Date =>
  new Date(Date.now() + env.SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);

const safeUser = (user: {
  id: string;
  name: string;
  mobile: string;
  email: string;
  age: number;
  dateOfBirth: Date;
  gender: string;
  role: string;
  registrationStatus: string;
  createdAt: Date;
}) => ({
  id: user.id,
  name: user.name,
  mobile: user.mobile,
  email: user.email,
  age: user.age,
  dateOfBirth: user.dateOfBirth,
  gender: user.gender,
  role: user.role,
  registrationStatus: user.registrationStatus,
  createdAt: user.createdAt,
});

const issueSession = async (
  res: Response,
  userId: string,
): Promise<void> => {
  const rawToken = generateSessionToken();
  const expiresAt = sessionExpiry();

  await createSession({
    tokenHash: hashToken(rawToken),
    userId,
    expiresAt,
  });

  setSessionCookie(res, rawToken, expiresAt);
};

const getSafeCurrentUser = async (userId: string) => {
  const user = await findUserById(userId);

  if (!user || user.registrationStatus !== "COMPLETED") {
    throw new AppError("User session is no longer valid.", 401);
  }

  return safeUser(user);
};

export const login = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const email = normalizeEmail(req.body.email);

  const user = await findUserByEmail(email);

  if (!user?.passwordHash) {
    throw new AppError("Invalid email or password.", 401);
  }

  const passwordMatches = await argon2.verify(
    user.passwordHash,
    req.body.password,
  );

  if (!passwordMatches) {
    throw new AppError("Invalid email or password.", 401);
  }

  if (!user.emailVerifiedAt) {
    throw new AppError("Email verification is required.", 403);
  }

  if (user.registrationStatus !== "COMPLETED") {
    res.setHeader("Cache-Control", "no-store");

    res.status(200).json({
      success: true,
      code: "REGISTRATION_INCOMPLETE",
      message: "Please complete your registration.",
      data: {
        registrationToken: generateRegistrationToken(user.id),
        nextStep: "ADDRESS_DETAILS",
      },
    });

    return;
  }

  const trustedDeviceToken = req.cookies?.[
    getTrustedDeviceCookieName(user.id)
  ] as string | undefined;

  const trusted = await verifyTrustedDevice(
    user.id,
    trustedDeviceToken,
  );

  if (trusted) {
    await issueSession(res, user.id);

    res.setHeader("Cache-Control", "no-store");

    res.status(200).json({
      success: true,
      code: "LOGIN_SUCCESS",
      message: "Login successful.",
      data: {
        user: safeUser(user),
        otpRequired: false,
      },
    });

    return;
  }

  await requestOtp({
    userId: user.id,
    email: user.email,
    purpose: "LOGIN",
  });

  res.setHeader("Cache-Control", "no-store");

  res.status(200).json({
    success: true,
    code: "LOGIN_OTP_REQUIRED",
    message: "Verification OTP sent to your registered email.",
    data: {
      loginChallengeToken: generateLoginChallengeToken(user.id),
      otpRequired: true,
    },
  });
};

export const forgotPassword = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const email = normalizeEmail(req.body.email);

  const user = await findUserByEmail(email);

  // Same response for existing and non-existing accounts.
  if (
    user &&
    user.registrationStatus === "COMPLETED" &&
    user.emailVerifiedAt
  ) {
    try {
      await requestOtp({
        userId: user.id,
        email: user.email,
        purpose: "PASSWORD_RESET",
      });
    } catch (error) {
      // Preserve the generic response for OTP cooldown.
      if (!(error instanceof AppError) || error.statusCode !== 429) {
        throw error;
      }
    }
  }

  const resetChallengeToken =
    generatePasswordResetChallengeToken(email);

  res.setHeader("Cache-Control", "no-store");

  res.status(200).json({
    success: true,
    message:
      "If an eligible account exists, a password reset OTP has been sent.",
    data: {
      resetChallengeToken,
    },
  });
};

export const verifyPasswordResetOtp = async (
  req: Request,
  res: Response,
): Promise<void> => {
  let email: string;

  try {
    email = verifyPasswordResetChallengeToken(
      req.body.resetChallengeToken,
    ).email;
  } catch {
    throw new AppError(
      "Invalid or expired password reset request.",
      401,
    );
  }

  const user = await findUserByEmail(normalizeEmail(email));

  if (
    !user ||
    user.registrationStatus !== "COMPLETED" ||
    !user.emailVerifiedAt
  ) {
    throw new AppError(
      "Invalid or expired password reset request.",
      400,
    );
  }

  const result = await verifyOtp({
    userId: user.id,
    purpose: "PASSWORD_RESET",
    otp: req.body.otp,
  });

  if (!result.verified) {
    const messages = {
      INVALID: "Incorrect OTP.",
      EXPIRED: "OTP has expired. Please request a new OTP.",
      ATTEMPTS_EXCEEDED:
        "Maximum OTP attempts exceeded. Request a new OTP.",
      NOT_FOUND: "No active OTP found. Please request a new OTP.",
    };

    throw new AppError(messages[result.reason], 400);
  }

  const resetToken = generatePasswordResetToken(user.id);

  res.setHeader("Cache-Control", "no-store");

  res.status(200).json({
    success: true,
    message: "OTP verified successfully.",
    data: {
      resetToken,
    },
  });
};

export const resetPassword = async (
  req: Request,
  res: Response,
): Promise<void> => {
  let userId: string;

  try {
    userId = verifyPasswordResetToken(
      req.body.resetToken,
    ).sub;
  } catch {
    throw new AppError(
      "Invalid or expired password reset request.",
      401,
    );
  }

  const user = await findUserById(userId);

  if (
    !user ||
    user.registrationStatus !== "COMPLETED" ||
    !user.emailVerifiedAt
  ) {
    throw new AppError(
      "Invalid password reset request.",
      401,
    );
  }

  const passwordHash = await argon2.hash(
    req.body.newPassword,
    {
      type: argon2.argon2id,
    },
  );

  await updateUserPassword(userId, passwordHash);

  await Promise.all([
    revokeAllUserSessions(userId),
    revokeAllTrustedDevices(userId),
  ]);

  clearSessionCookie(res);
  clearTrustedDeviceCookie(res, userId);

  res.setHeader("Cache-Control", "no-store");

  res.status(200).json({
    success: true,
    message:
      "Password reset successful. Please login again.",
  });
};

const getLoginChallengeUser = async (token: string) => {
  let userId: string;

  try {
    userId = verifyLoginChallengeToken(token).sub;
  } catch {
    throw new AppError(
      "Invalid or expired login verification request.",
      401,
    );
  }

  const user = await findUserById(userId);

  if (
    !user ||
    !user.emailVerifiedAt ||
    user.registrationStatus !== "COMPLETED"
  ) {
    throw new AppError("Invalid login verification request.", 401);
  }

  return user;
};

export const verifyLoginOtp = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const user = await getLoginChallengeUser(
    req.body.loginChallengeToken,
  );

  const result = await verifyOtp({
    userId: user.id,
    purpose: "LOGIN",
    otp: req.body.otp,
  });

  if (!result.verified) {
    const messages = {
      INVALID: "Incorrect OTP.",
      EXPIRED: "OTP has expired. Please request a new OTP.",
      ATTEMPTS_EXCEEDED:
        "Maximum OTP attempts exceeded. Request a new OTP.",
      NOT_FOUND: "No active OTP found. Please request a new OTP.",
    };

    throw new AppError(messages[result.reason], 400);
  }

  const trustedDevice = await registerTrustedDevice({
    userId: user.id,
    deviceName: req.body.deviceName,
    userAgent: req.get("user-agent"),
  });

  setTrustedDeviceCookie(
    res,
    user.id,
    trustedDevice.rawToken,
    trustedDevice.expiresAt,
  );

  await issueSession(res, user.id);

  res.setHeader("Cache-Control", "no-store");

  res.status(200).json({
    success: true,
    message: "Login successful. This device is trusted for 7 days.",
    data: {
      user: safeUser(user),
      otpRequired: false,
      trustedDeviceExpiresAt: trustedDevice.expiresAt,
    },
  });
};

export const resendLoginOtp = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const user = await getLoginChallengeUser(
    req.body.loginChallengeToken,
  );

  await requestOtp({
    userId: user.id,
    email: user.email,
    purpose: "LOGIN",
  });

  res.status(200).json({
    success: true,
    message: "A new login OTP has been sent to your email.",
  });
};

export const refreshAccessToken = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  const user = await getSafeCurrentUser(
    res.locals.userId as string,
  );

  res.setHeader("Cache-Control", "no-store");

  res.status(200).json({
    success: true,
    message: "Session is active.",
    data: { user },
  });
};

export const logout = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const rawToken = req.cookies?.sessionId as string | undefined;

  if (rawToken) {
    await revokeSessionByTokenHash(hashToken(rawToken));
  }

  clearSessionCookie(res);

  res.status(200).json({
    success: true,
    message: "Logout successful.",
  });
};

export const logoutAllDevices = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  const userId = res.locals.userId as string;

  await Promise.all([
    revokeAllUserSessions(userId),
    revokeAllTrustedDevices(userId),
  ]);

  clearSessionCookie(res);
  clearTrustedDeviceCookie(res, userId);

  res.status(200).json({
    success: true,
    message: "Logged out from all devices successfully.",
  });
};

export const getCurrentUser = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  const user = await getSafeCurrentUser(
    res.locals.userId as string,
  );

  res.setHeader("Cache-Control", "no-store");

  res.status(200).json({
    success: true,
    data: { user },
  });
};
