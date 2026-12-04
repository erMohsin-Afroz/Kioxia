
import { prisma } from "../config/database.js";

export type OtpPurpose =
  | "REGISTRATION"
  | "LOGIN"
  | "EMAIL_CHANGE"
  | "PASSWORD_RESET";

export interface CreateOtpRecord {
  id: string;
  userId: string;
  email: string;
  codeHash: string;
  purpose: OtpPurpose;
  expiresAt: Date;
  lastSentAt: Date;
}


export const findLatestOtpForCooldown = (
  userId: string,
  purpose: OtpPurpose,
) =>
  prisma.emailOtp.findFirst({
    where: {
      userId,
      purpose,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

export const findActiveOtp = (
  userId: string,
  purpose: OtpPurpose,
) =>
  prisma.emailOtp.findFirst({
    where: {
      userId,
      purpose,
      consumedAt: null,
      verifiedAt: null,
    },
    orderBy: {
      createdAt: "desc",
    },
  });


export const replaceActiveOtpsAndCreate = async (
  data: CreateOtpRecord,
) =>
  prisma.$transaction(async (tx) => {
    await tx.emailOtp.updateMany({
      where: {
        userId: data.userId,
        purpose: data.purpose,
        consumedAt: null,
        verifiedAt: null,
      },
      data: {
        consumedAt: new Date(),
      },
    });

    return tx.emailOtp.create({
      data,
    });
  });

export const findOtpById = (id: string) =>
  prisma.emailOtp.findUnique({
    where: { id },
  });

export const incrementOtpAttempts = async (
  id: string,
  expectedAttempts: number,
  now: Date,
) =>
  prisma.emailOtp.updateMany({
    where: {
      id,
      attempts: expectedAttempts,
      verifiedAt: null,
      consumedAt: null,
      expiresAt: {
        gt: now,
      },
    },
    data: {
      attempts: {
        increment: 1,
      },
    },
  });

export const consumeOtp = async (
  id: string,
  expectedAttempts: number,
  now: Date,
) =>
  prisma.emailOtp.updateMany({
    where: {
      id,
      attempts: expectedAttempts,
      verifiedAt: null,
      consumedAt: null,
      expiresAt: {
        gt: now,
      },
    },
    data: {
      verifiedAt: now,
      consumedAt: now,
    },
  });

export const invalidateOtp = (id: string) =>
  prisma.emailOtp.updateMany({
    where: {
      id,
      consumedAt: null,
    },
    data: {
      consumedAt: new Date(),
    },
  });
