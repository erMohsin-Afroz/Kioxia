
import { prisma } from "../config/database.js";

export const findActiveInvitationByEmail = async (email: string) =>
  prisma.adminInvitation.findFirst({
    where: {
      email,
      acceptedAt: null,
      revokedAt: null,
      expiresAt: { gt: new Date() },
    },
  });

export const createAdminInvitation = async (data: {
  email: string;
  tokenHash: string;
  expiresAt: Date;
  createdById: string;
}) =>
  prisma.$transaction(async (tx) => {
    await tx.adminInvitation.updateMany({
      where: {
        email: data.email,
        acceptedAt: null,
        revokedAt: null,
      },
      data: { revokedAt: new Date() },
    });

    return tx.adminInvitation.create({
      data,
    });
  });

export const revokeAdminInvitation = async (id: string) =>
  prisma.adminInvitation.updateMany({
    where: {
      id,
      acceptedAt: null,
      revokedAt: null,
    },
    data: { revokedAt: new Date() },
  });
