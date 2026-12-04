
import { prisma } from "../config/database.js";

export const findUserByMobile = async (mobile: string) =>
  prisma.user.findUnique({
    where: { mobile },
  });

export const findUserById = async (userId: string) =>
  prisma.user.findUnique({
    where: { id: userId },
  });

export const findUserByEmail = async (email: string) =>
  prisma.user.findUnique({
    where: { email },
  });

export const updateUserPassword = async (
  userId: string,
  passwordHash: string,
) =>
  prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
  });

export const createSession = async (data: {
  tokenHash: string;
  userId: string;
  expiresAt: Date;
}) =>
  prisma.session.create({
    data: {
      tokenHash: data.tokenHash,
      userId: data.userId,
      expiresAt: data.expiresAt,
    },
  });

export const findSessionByTokenHash = async (tokenHash: string) =>
  prisma.session.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

export const revokeSessionByTokenHash = async (tokenHash: string) =>
  prisma.session.updateMany({
    where: { tokenHash, revokedAt: null },
    data: { revokedAt: new Date() },
  });

export const revokeSessionById = async (sessionId: string) =>
  prisma.session.updateMany({
    where: { id: sessionId, revokedAt: null },
    data: { revokedAt: new Date() },
  });

export const revokeAllUserSessions = async (userId: string) =>
  prisma.session.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
