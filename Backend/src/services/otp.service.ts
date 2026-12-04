
import {
  createHmac,
  randomInt,
  randomUUID,
  timingSafeEqual,
} from "node:crypto";

import { env } from "../config/env.js";
import {
  consumeOtp,
  findActiveOtp,
  findLatestOtpForCooldown,
  incrementOtpAttempts,
  invalidateOtp,
  replaceActiveOtpsAndCreate,
  type OtpPurpose,
} from "../repositories/otp.repository.js";

import { sendOtpEmail } from "./email.service.js";
import { AppError } from "../utils/app-error.js";

const hashOtp = (
  id: string,
  userId: string,
  purpose: OtpPurpose,
  email: string,
  otp: string,
): string =>
  createHmac("sha256", env.OTP_HASH_SECRET)
    .update(`${id}:${userId}:${purpose}:${email}:${otp}`)
    .digest("hex");

const isValidOtpFormat = (otp: string): boolean =>
  /^\d{6}$/.test(otp);

export interface RequestOtpInput {
  userId: string;
  email: string;
  purpose: OtpPurpose;
}

export interface VerifyOtpInput {
  userId: string;
  purpose: OtpPurpose;
  otp: string;
}

export const requestOtp = async ({
  userId,
  email,
  purpose,
}: RequestOtpInput): Promise<void> => {
  const now = new Date();

  const latestOtp = await findLatestOtpForCooldown(userId, purpose);

  if (latestOtp) {
    const cooldownEndsAt =
      latestOtp.lastSentAt.getTime() +
      env.OTP_RESEND_COOLDOWN_SECONDS * 1000;

    if (now.getTime() < cooldownEndsAt) {
      const remainingSeconds = Math.ceil(
        (cooldownEndsAt - now.getTime()) / 1000,
      );

      throw new AppError(
        `Please wait ${remainingSeconds} seconds before requesting another OTP.`,
        429,
      );
    }
  }

  const id = randomUUID();
  const otp = randomInt(0, 1_000_000)
    .toString()
    .padStart(6, "0");

  const codeHash = hashOtp(
    id,
    userId,
    purpose,
    email.toLowerCase(),
    otp,
  );

  const expiresAt = new Date(
    now.getTime() + env.OTP_EXPIRY_MINUTES * 60 * 1000,
  );

  const record = await replaceActiveOtpsAndCreate({
    id,
    userId,
    email: email.toLowerCase(),
    codeHash,
    purpose,
    expiresAt,
    lastSentAt: now,
  });

  try {
    await sendOtpEmail(email, otp, purpose);
  } catch {
    await invalidateOtp(record.id);

    throw new AppError(
      "Unable to send verification email. Please try again later.",
      503,
    );
  }
};

export type VerifyOtpResult =
  | { verified: true }
  | {
      verified: false;
      reason: "INVALID" | "EXPIRED" | "ATTEMPTS_EXCEEDED" | "NOT_FOUND";
      remainingAttempts?: number;
    };

export const verifyOtp = async ({
  userId,
  purpose,
  otp,
}: VerifyOtpInput): Promise<VerifyOtpResult> => {
  if (!isValidOtpFormat(otp)) {
    return {
      verified: false,
      reason: "INVALID",
    };
  }

  const record = await findActiveOtp(userId, purpose);

  if (!record) {
    return {
      verified: false,
      reason: "NOT_FOUND",
    };
  }

  const now = new Date();

  if (record.expiresAt.getTime() <= now.getTime()) {
    await invalidateOtp(record.id);

    return {
      verified: false,
      reason: "EXPIRED",
    };
  }

  if (record.attempts >= env.OTP_MAX_ATTEMPTS) {
    await invalidateOtp(record.id);

    return {
      verified: false,
      reason: "ATTEMPTS_EXCEEDED",
    };
  }

  const submittedHash = hashOtp(
    record.id,
    record.userId,
    purpose,
    record.email,
    otp,
  );

  const submittedBuffer = Buffer.from(submittedHash, "hex");
  const storedBuffer = Buffer.from(record.codeHash, "hex");
  const hashesMatch = submittedBuffer.length === storedBuffer.length &&
    timingSafeEqual(submittedBuffer, storedBuffer);

  if (!hashesMatch) {
    const updated = await incrementOtpAttempts(
      record.id,
      record.attempts,
      now,
    );

    if (updated.count !== 1) {
      return {
        verified: false,
        reason: "INVALID",
      };
    }

    const remainingAttempts =
      env.OTP_MAX_ATTEMPTS - (record.attempts + 1);

    if (remainingAttempts <= 0) {
      await invalidateOtp(record.id);

      return {
        verified: false,
        reason: "ATTEMPTS_EXCEEDED",
      };
    }

    return {
      verified: false,
      reason: "INVALID",
      remainingAttempts,
    };
  }

  const consumed = await consumeOtp(
    record.id,
    record.attempts,
    now,
  );

  if (consumed.count !== 1) {
    return {
      verified: false,
      reason: "INVALID",
    };
  }

  return {
    verified: true,
  };
};
