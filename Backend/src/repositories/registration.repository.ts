
import { prisma } from "../config/database.js";

export const findRegistrationUserById = async (userId: string) =>
  prisma.user.findUnique({
    where: { id: userId },
  });

export const createRegistrationUser = async (data: {
  name: string;
  mobile: string;
  email: string;
  passwordHash: string;
  age: number;
  dateOfBirth: Date;
  gender: string;
  role: "USER" | "ADMIN";
  invitationTokenHash?: string;
  bootstrapAuthorized?: boolean;
}) =>
  prisma.$transaction(async (tx) => {
    if (data.role === "ADMIN") {
      const hasBootstrapAuthorization = data.bootstrapAuthorized === true;
      const hasInvitationToken = Boolean(data.invitationTokenHash);

      // Bootstrap Secret and invitation token must never be used together.
      if (hasBootstrapAuthorization && hasInvitationToken) {
        throw new Error("ADMIN_AUTHORIZATION_INVALID");
      }

      const adminCount = await tx.user.count({
        where: { role: "ADMIN" },
      });

      if (adminCount === 0) {
        // The first Admin must be authorized using the bootstrap secret.
        if (!hasBootstrapAuthorization || hasInvitationToken) {
          throw new Error("ADMIN_BOOTSTRAP_REQUIRED");
        }
      } else {
        // Every subsequent Admin must use an invitation.
        if (!hasInvitationToken || hasBootstrapAuthorization) {
          throw new Error("ADMIN_INVITATION_REQUIRED");
        }

        const now = new Date();

        const invitation = await tx.adminInvitation.findFirst({
          where: {
            email: data.email,
            tokenHash: data.invitationTokenHash!,
            acceptedAt: null,
            revokedAt: null,
            expiresAt: { gt: now },
          },
          select: {
            id: true,
          },
        });

        if (!invitation) {
          throw new Error("ADMIN_INVITATION_INVALID");
        }

        // Atomically accept the invitation.
        // If another request has already accepted/revoked/expired it,
        // accepted.count will be zero.
        const accepted = await tx.adminInvitation.updateMany({
          where: {
            id: invitation.id,
            email: data.email,
            tokenHash: data.invitationTokenHash!,
            acceptedAt: null,
            revokedAt: null,
            expiresAt: { gt: now },
          },
          data: {
            acceptedAt: now,
          },
        });

        if (accepted.count !== 1) {
          throw new Error("ADMIN_INVITATION_INVALID");
        }
      }
    }

    return tx.user.create({
      data: {
        name: data.name,
        mobile: data.mobile,
        email: data.email,
        passwordHash: data.passwordHash,
        age: data.age,
        dateOfBirth: data.dateOfBirth,
        gender: data.gender,
        role: data.role,
        registrationStatus: "PENDING",
      },
    });
  });

export const markRegistrationEmailVerified = async (userId: string) =>
  prisma.user.updateMany({
    where: {
      id: userId,
      registrationStatus: "PENDING",
      emailVerifiedAt: null,
    },
    data: {
      emailVerifiedAt: new Date(),
    },
  });

export const completeUserRegistration = async (
  userId: string,
  address: {
    addressLine1: string;
    addressLine2?: string;
    landmark?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  },
) =>
  prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error("REGISTRATION_USER_NOT_FOUND");
    }

    if (user.registrationStatus === "COMPLETED") {
      throw new Error("REGISTRATION_ALREADY_COMPLETED");
    }

    if (!user.emailVerifiedAt) {
      throw new Error("REGISTRATION_EMAIL_NOT_VERIFIED");
    }

    await tx.address.create({
      data: {
        ...address,
        addressLine2: address.addressLine2 || null,
        landmark: address.landmark || null,
        userId,
      },
    });

    return tx.user.update({
      where: { id: userId },
      data: {
        registrationStatus: "COMPLETED",
      },
    });
  });
