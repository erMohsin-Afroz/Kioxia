
import type { Request, Response } from "express";
import argon2 from "argon2";

import { env } from "../config/env.js";
import { prisma } from "../config/database.js";

import { findUserByMobile } from "../repositories/auth.repository.js";

import {
  createRegistrationUser,
  findRegistrationUserById,
  markRegistrationEmailVerified,
} from "../repositories/registration.repository.js";

import {
  findGuestByClaimedUserId,
  markGuestOtpVerified,
} from "../repositories/guest.repository.js";

import { requestOtp, verifyOtp } from "../services/otp.service.js";
import { AppError } from "../utils/app-error.js";

import {
  generateRegistrationToken,
  generateSessionToken,
  hashToken,
  safeSecretCompare,
} from "../utils/token.util.js";

import { setSessionCookie } from "../middleware/auth.middleware.js";
import { normalizeEmail } from "../schemas/common.schema.js";

const normalizeMobile = (mobile: string): string =>
  mobile.replace(/[\s-]/g, "");

const handleRegistrationError = (error: unknown): never => {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error
  ) {
    if (error.code === "P2002") {
      throw new AppError(
        "Mobile number or email is already registered.",
        409,
      );
    }
  }

  if (error instanceof Error) {
    const messages: Record<string, [string, number]> = {
      ADMIN_BOOTSTRAP_REQUIRED: [
        "Admin bootstrap authorization is required.",
        403,
      ],
      ADMIN_AUTHORIZATION_INVALID: [
        "Use either bootstrap authorization or an admin invitation, not both.",
        403,
      ],
      ADMIN_INVITATION_REQUIRED: [
        "An admin invitation is required.",
        403,
      ],
      ADMIN_INVITATION_INVALID: [
        "Admin invitation is invalid, expired, revoked, or already used.",
        403,
      ],
      REGISTRATION_USER_NOT_FOUND: [
        "Registration user not found.",
        404,
      ],
      REGISTRATION_ALREADY_COMPLETED: [
        "Registration is already completed.",
        409,
      ],
      REGISTRATION_EMAIL_NOT_VERIFIED: [
        "Please verify your email before continuing.",
        403,
      ],
    };

    const match = messages[error.message];

    if (match) {
      throw new AppError(match[0], match[1]);
    }
  }

  throw error;
};

// -----------------------------------------------------
// REGISTER PERSONAL DETAILS
// Existing public registration flow remains unchanged.
// -----------------------------------------------------

export const registerPersonalDetails = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const input = req.body;

  const mobile = normalizeMobile(input.mobile);
  const email = normalizeEmail(input.email);
  const role: "USER" | "ADMIN" = input.role ?? "USER";

  if (await findUserByMobile(mobile)) {
    throw new AppError(
      "This mobile number is already registered.",
      409,
    );
  }

  const passwordHash = await argon2.hash(input.password, {
    type: argon2.argon2id,
  });

  let bootstrapAuthorized = false;

  if (role === "ADMIN" && input.adminBootstrapSecret) {
    bootstrapAuthorized = safeSecretCompare(
      input.adminBootstrapSecret,
      env.ADMIN_BOOTSTRAP_SECRET,
    );

    if (!bootstrapAuthorized) {
      throw new AppError(
        "Invalid admin bootstrap secret.",
        403,
      );
    }
  }

  try {
    const user = await createRegistrationUser({
      name: input.name,
      mobile,
      email,
      passwordHash,
      age: input.age,
      dateOfBirth: input.dateOfBirth,
      gender: input.gender,
      role,
      bootstrapAuthorized,
      invitationTokenHash: input.invitationToken
        ? hashToken(input.invitationToken)
        : undefined,
    });

    await requestOtp({
      userId: user.id,
      email: user.email,
      purpose: "REGISTRATION",
    });

    res.setHeader("Cache-Control", "no-store");

    res.status(201).json({
      success: true,
      code: "REGISTRATION_OTP_SENT",
      message: "Personal details saved. OTP sent to your email.",
      data: {
        userId: user.id,
        role: user.role,
        registrationToken: generateRegistrationToken(user.id),
        nextStep: "EMAIL_VERIFICATION",
      },
    });
  } catch (error) {
    handleRegistrationError(error);
  }
};

// -----------------------------------------------------
// VERIFY REGISTRATION EMAIL OTP
// Supports both normal users and invited guests.
// Guest details are returned only after OTP verification.
// -----------------------------------------------------

export const verifyRegistrationEmailOtp = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const userId = res.locals.userId as string;

  const user = await findRegistrationUserById(userId);

  if (!user) {
    throw new AppError("Registration user not found.", 404);
  }

  if (user.registrationStatus === "COMPLETED") {
    throw new AppError(
      "Registration is already completed.",
      409,
    );
  }

  if (!user.emailVerifiedAt) {
    const result = await verifyOtp({
      userId,
      purpose: "REGISTRATION",
      otp: req.body.otp,
    });

    if (!result.verified) {
      const messages = {
        INVALID: "Incorrect OTP.",
        EXPIRED: "OTP has expired. Please request a new OTP.",
        ATTEMPTS_EXCEEDED:
          "Maximum OTP attempts exceeded. Request a new OTP.",
        NOT_FOUND:
          "No active OTP found. Please request a new OTP.",
      };

      throw new AppError(messages[result.reason], 400);
    }

    const updated = await markRegistrationEmailVerified(userId);

    if (updated.count !== 1) {
      const latest = await findRegistrationUserById(userId);

      if (!latest?.emailVerifiedAt) {
        throw new AppError(
          "Unable to verify email. Please try again.",
          409,
        );
      }
    }
  }

  // If this user belongs to an invited guest,
  // mark the guest invitation as OTP verified.
  await markGuestOtpVerified(userId);

  // Fetch guest details only after email verification.
  const guestInvitation = await findGuestByClaimedUserId(userId);

  res.setHeader("Cache-Control", "no-store");

  res.status(200).json({
    success: true,
    message: "Email verified successfully.",
    data: {
      emailVerified: true,
      role: user.role,
      nextStep: "ADDRESS_DETAILS",

      // Normal registration receives null.
      // Invited guest receives prefilled details.
      guestPrefill: guestInvitation
        ? {
            name: guestInvitation.name,
            mobile: guestInvitation.mobile,
            email: guestInvitation.email,
            age: guestInvitation.age,
            dateOfBirth: guestInvitation.dateOfBirth,
            gender: guestInvitation.gender,
            address: {
              addressLine1: guestInvitation.addressLine1,
              addressLine2: guestInvitation.addressLine2,
              landmark: guestInvitation.landmark,
              city: guestInvitation.city,
              state: guestInvitation.state,
              postalCode: guestInvitation.postalCode,
              country: guestInvitation.country,
            },
          }
        : null,
    },
  });
};

// -----------------------------------------------------
// RESEND REGISTRATION EMAIL OTP
// -----------------------------------------------------

export const resendRegistrationEmailOtp = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  const userId = res.locals.userId as string;

  const user = await findRegistrationUserById(userId);

  if (!user) {
    throw new AppError("Registration user not found.", 404);
  }

  if (user.registrationStatus === "COMPLETED") {
    throw new AppError(
      "Registration is already completed.",
      409,
    );
  }

  if (user.emailVerifiedAt) {
    throw new AppError("Email is already verified.", 409);
  }

  await requestOtp({
    userId: user.id,
    email: user.email,
    purpose: "REGISTRATION",
  });

  res.setHeader("Cache-Control", "no-store");

  res.status(200).json({
    success: true,
    message: "A new verification OTP has been sent to your email.",
  });
};

// -----------------------------------------------------
// COMPLETE REGISTRATION
// Updates guest invitation status when applicable.
// -----------------------------------------------------

export const completeRegistration = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const userId = res.locals.userId as string;

  try {
    const rawSessionToken = generateSessionToken();

    const expiresAt = new Date(
      Date.now() +
        env.SESSION_TTL_DAYS * 24 * 60 * 60 * 1000,
    );

    const completedUser = await prisma.$transaction(
      async (tx) => {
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
            ...req.body,
            addressLine2: req.body.addressLine2 || null,
            landmark: req.body.landmark || null,
            userId,
          },
        });

        const updatedUser = await tx.user.update({
          where: { id: userId },
          data: {
            registrationStatus: "COMPLETED",
          },
        });

        // Mark the linked guest invitation as REGISTERED.
        // Normal users will not have a matching guest record.
        await tx.guestInvitation.updateMany({
          where: {
            claimedUserId: userId,
            status: "INVITED",
            otpVerifiedAt: { not: null },
          },
          data: {
            status: "REGISTERED",
            registeredAt: new Date(),
          },
        });

        await tx.session.create({
          data: {
            tokenHash: hashToken(rawSessionToken),
            userId,
            expiresAt,
          },
        });

        return updatedUser;
      },
    );

    setSessionCookie(res, rawSessionToken, expiresAt);

    res.setHeader("Cache-Control", "no-store");

    res.status(200).json({
      success: true,
      message: "Registration completed successfully.",
      data: {
        user: {
          id: completedUser.id,
          name: completedUser.name,
          mobile: completedUser.mobile,
          email: completedUser.email,
          age: completedUser.age,
          dateOfBirth: completedUser.dateOfBirth,
          gender: completedUser.gender,
          role: completedUser.role,
          registrationStatus: completedUser.registrationStatus,
        },
      },
    });
  } catch (error) {
    handleRegistrationError(error);
  }
};

// -----------------------------------------------------
// RESUME REGISTRATION
// Existing flow remains unchanged.
// -----------------------------------------------------

export const resumeRegistration = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const user = await findUserByMobile(
    normalizeMobile(req.body.mobile),
  );

  if (!user || !user.passwordHash) {
    throw new AppError(
      "Invalid mobile number or password.",
      401,
    );
  }

  const validPassword = await argon2.verify(
    user.passwordHash,
    req.body.password,
  );

  if (
    !validPassword ||
    user.registrationStatus === "COMPLETED"
  ) {
    throw new AppError(
      "Invalid mobile number or password, or registration is already complete.",
      401,
    );
  }

  res.setHeader("Cache-Control", "no-store");

  res.status(200).json({
    success: true,
    message: "Registration can be resumed.",
    data: {
      registrationToken: generateRegistrationToken(user.id),
      nextStep: user.emailVerifiedAt
        ? "ADDRESS_DETAILS"
        : "EMAIL_VERIFICATION",
    },
  });
};
