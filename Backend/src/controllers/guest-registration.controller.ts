
import type { Request, Response } from "express";
import argon2 from "argon2";

import { prisma } from "../config/database.js";
import { requestOtp } from "../services/otp.service.js";
import { generateRegistrationToken } from "../utils/token.util.js";
import { AppError } from "../utils/app-error.js";
import { findGuestForRegistration } from "../repositories/guest.repository.js";

const normalizeMobile = (mobile: string) =>
  mobile.replace(/[\s-]/g, "");

const maskEmail = (email: string): string => {
  const [localPart, domain] = email.split("@");

  if (!localPart || !domain) {
    return "******";
  }

  const visiblePart =
    localPart.length <= 2
      ? localPart.charAt(0)
      : localPart.slice(0, 2);

  return `${visiblePart}${"*".repeat(
    Math.max(localPart.length - visiblePart.length, 3),
  )}@${domain}`;
};

/**
 * Check whether a pending guest invitation exists.
 * Only a masked email is returned before OTP verification.
 */
export const lookupGuestInvitation = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const name = String(req.body.name).trim();
  const mobile = normalizeMobile(String(req.body.mobile));

  const guest = await findGuestForRegistration(name, mobile);

  res.setHeader("Cache-Control", "no-store");

  if (!guest) {
    res.status(200).json({
      success: true,
      code: "GUEST_INVITATION_NOT_FOUND",
      message: "No pending guest invitation was found for these details.",
      data: {
        invitationFound: false,
        maskedEmail: null,
      },
    });

    return;
  }

  res.status(200).json({
    success: true,
    code: "GUEST_INVITATION_FOUND",
    message: "Guest invitation found. Continue to verify your email.",
    data: {
      invitationFound: true,
      maskedEmail: maskEmail(guest.email),
    },
  });
};

/**
 * Start guest registration and send OTP to the invited email.
 */
export const startGuestRegistration = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const name = String(req.body.name).trim();
  const mobile = normalizeMobile(String(req.body.mobile));

  const guest = await findGuestForRegistration(name, mobile);

  if (!guest) {
    throw new AppError(
      "No pending guest invitation was found for these details.",
      404,
    );
  }

  const existingUser = await prisma.user.findFirst({
    where: {
      OR: [
        { mobile: guest.mobile },
        { email: guest.email },
      ],
    },
  });

  if (existingUser) {
    throw new AppError(
      "An account already exists with this mobile number or email.",
      409,
    );
  }

  const passwordHash = await argon2.hash(req.body.password, {
    type: argon2.argon2id,
  });

  const user = await prisma.$transaction(async (tx) => {
    const latestGuest = await tx.guestInvitation.findUnique({
      where: { id: guest.id },
    });

    if (
      !latestGuest ||
      latestGuest.status !== "INVITED" ||
      latestGuest.claimedUserId
    ) {
      throw new AppError(
        "This guest invitation has already been claimed.",
        409,
      );
    }

    const createdUser = await tx.user.create({
      data: {
        name: latestGuest.name,
        mobile: latestGuest.mobile,
        email: latestGuest.email,
        passwordHash,
        age: latestGuest.age,
        dateOfBirth: latestGuest.dateOfBirth,
        gender: latestGuest.gender,
        role: "USER",
        registrationStatus: "PENDING",
      },
    });

    const claimed = await tx.guestInvitation.updateMany({
      where: {
        id: latestGuest.id,
        status: "INVITED",
        claimedUserId: null,
      },
      data: {
        claimedUserId: createdUser.id,
      },
    });

    if (claimed.count !== 1) {
      throw new AppError(
        "This guest invitation has already been claimed.",
        409,
      );
    }

    return createdUser;
  });

  try {
    await requestOtp({
      userId: user.id,
      email: user.email,
      purpose: "REGISTRATION",
    });
  } catch (error) {
    await prisma.$transaction([
      prisma.guestInvitation.updateMany({
        where: {
          id: guest.id,
          claimedUserId: user.id,
        },
        data: {
          claimedUserId: null,
        },
      }),
      prisma.user.delete({
        where: { id: user.id },
      }),
    ]);

    throw error;
  }

  res.setHeader("Cache-Control", "no-store");

  res.status(201).json({
    success: true,
    code: "GUEST_REGISTRATION_OTP_SENT",
    message: "Invitation verified. OTP sent to your registered email.",
    data: {
      userId: user.id,
      registrationToken: generateRegistrationToken(user.id),
      nextStep: "EMAIL_VERIFICATION",
    },
  });
};
