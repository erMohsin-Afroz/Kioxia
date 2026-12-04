
import crypto from "node:crypto";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { jwtConfig } from "../config/jwt.js";

export interface RegistrationTokenPayload extends JwtPayload {
  sub: string;
  type: "registration";
}

export interface LoginChallengePayload extends JwtPayload {
  sub: string;
  type: "login-otp";
}

export interface PasswordResetChallengePayload extends JwtPayload {
  email: string;
  type: "password-reset-challenge";
}

export interface PasswordResetPayload extends JwtPayload {
  sub: string;
  type: "password-reset";
}

export const generateRegistrationToken = (userId: string): string =>
  jwt.sign(
    { type: "registration" },
    jwtConfig.registrationSecret,
    { subject: userId, expiresIn: "30m" },
  );

export const verifyRegistrationToken = (token: string): RegistrationTokenPayload => {
  const decoded = jwt.verify(token, jwtConfig.registrationSecret);

  if (
    typeof decoded === "string" ||
    decoded.type !== "registration" ||
    typeof decoded.sub !== "string"
  ) {
    throw new Error("Invalid registration token.");
  }

  return decoded as RegistrationTokenPayload;
};

export const generateLoginChallengeToken = (userId: string): string =>
  jwt.sign(
    { type: "login-otp" },
    jwtConfig.registrationSecret,
    { subject: userId, expiresIn: "10m" },
  );

export const verifyLoginChallengeToken = (token: string): LoginChallengePayload => {
  const decoded = jwt.verify(token, jwtConfig.registrationSecret);

  if (
    typeof decoded === "string" ||
    decoded.type !== "login-otp" ||
    typeof decoded.sub !== "string"
  ) {
    throw new Error("Invalid login challenge.");
  }

  return decoded as LoginChallengePayload;
};

export const hashToken = (token: string): string =>
  crypto.createHash("sha256").update(token).digest("hex");

export const generateSessionToken = (): string =>
  crypto.randomBytes(32).toString("base64url");

export const generateInvitationToken = (): string =>
  crypto.randomBytes(32).toString("base64url");

export const safeSecretCompare = (provided: string, expected: string): boolean => {
  const providedHash = crypto.createHash("sha256").update(provided).digest();
  const expectedHash = crypto.createHash("sha256").update(expected).digest();

  return crypto.timingSafeEqual(providedHash, expectedHash);
};

export const generatePasswordResetChallengeToken = (
  email: string,
): string =>
  jwt.sign(
    {
      type: "password-reset-challenge",
      email,
    },
    jwtConfig.registrationSecret,
    { expiresIn: "10m" },
  );

export const verifyPasswordResetChallengeToken = (
  token: string,
): PasswordResetChallengePayload => {
  const decoded = jwt.verify(
    token,
    jwtConfig.registrationSecret,
  );

  if (
    typeof decoded === "string" ||
    decoded.type !== "password-reset-challenge" ||
    typeof decoded.email !== "string"
  ) {
    throw new Error("Invalid password reset challenge.");
  }

  return decoded as PasswordResetChallengePayload;
};

export const generatePasswordResetToken = (
  userId: string,
): string =>
  jwt.sign(
    {
      type: "password-reset",
    },
    jwtConfig.registrationSecret,
    {
      subject: userId,
      expiresIn: "5m",
    },
  );

export const verifyPasswordResetToken = (
  token: string,
): PasswordResetPayload => {
  const decoded = jwt.verify(
    token,
    jwtConfig.registrationSecret,
  );

  if (
    typeof decoded === "string" ||
    decoded.type !== "password-reset" ||
    typeof decoded.sub !== "string"
  ) {
    throw new Error("Invalid password reset token.");
  }

  return decoded as PasswordResetPayload;
};