
import { prisma } from "../config/database.js";

export const findTrustedDevice = async (
  userId: string,
  tokenHash: string,
) =>
  prisma.trustedDevice.findFirst({
    where: {
      userId,
      tokenHash,
      revokedAt: null,
      expiresAt: { gt: new Date() },
    },
  });

export const createTrustedDevice = async (data: {
  userId: string;
  tokenHash: string;
  deviceName?: string;
  userAgent?: string;
  expiresAt: Date;
}) =>
  prisma.trustedDevice.create({
    data: {
      userId: data.userId,
      tokenHash: data.tokenHash,
      deviceName: data.deviceName,
      userAgent: data.userAgent,
      expiresAt: data.expiresAt,
    },
  });

export const updateTrustedDeviceLastUsed = async (id: string) =>
  prisma.trustedDevice.updateMany({
    where: {
      id,
      revokedAt: null,
      expiresAt: { gt: new Date() },
    },
    data: { lastUsedAt: new Date() },
  });

export const revokeTrustedDevice = async (
  userId: string,
  tokenHash: string,
) =>
  prisma.trustedDevice.updateMany({
    where: {
      userId,
      tokenHash,
      revokedAt: null,
    },
    data: { revokedAt: new Date() },
  });

export const revokeAllTrustedDevices = async (userId: string) =>
  prisma.trustedDevice.updateMany({
    where: {
      userId,
      revokedAt: null,
    },
    data: { revokedAt: new Date() },
  });
