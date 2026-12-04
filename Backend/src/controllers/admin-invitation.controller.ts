
import type { Request, Response } from "express";

import { env } from "../config/env.js";
import { AppError } from "../utils/app-error.js";
import { generateInvitationToken, hashToken } from "../utils/token.util.js";

import {
  createAdminInvitation,
} from "../repositories/admin-invitation.repository.js";

import { findUserByEmail } from "../repositories/auth.repository.js";
import { sendEmail } from "../services/email.service.js";

export const createAdminInvitationRequest = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const email = String(req.body.email).trim().toLowerCase();
  const createdById = res.locals.userId as string;

  const existingUser = await findUserByEmail(email);

  if (existingUser) {
    throw new AppError("An account with this email already exists.", 409);
  }

  const rawToken = generateInvitationToken();
  const expiresAt = new Date(
    Date.now() + env.ADMIN_INVITATION_TTL_HOURS * 60 * 60 * 1000,
  );

  const invitation = await createAdminInvitation({
    email,
    tokenHash: hashToken(rawToken),
    expiresAt,
    createdById,
  });

  const registrationUrl = new URL("/register", env.FRONTEND_URL);
  registrationUrl.searchParams.set("role", "ADMIN");
  registrationUrl.searchParams.set("invitationToken", rawToken);

  try {
    await sendEmail({
      to: email,
      subject: "KIOXIA KONNECT - Admin invitation",
      text: `You have been invited to register as an administrator.\n\nComplete your registration using this link:\n${registrationUrl.toString()}\n\nThis invitation expires in ${env.ADMIN_INVITATION_TTL_HOURS} hours and can only be used once.`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:24px">
          <h2>KIOXIA KONNECT</h2>
          <p>You have been invited to register as an administrator.</p>
          <p><a href="${registrationUrl.toString()}">Accept admin invitation</a></p>
          <p>This invitation expires in ${env.ADMIN_INVITATION_TTL_HOURS} hours and can only be used once.</p>
        </div>
      `,
    });
  } catch {
    await import("../repositories/admin-invitation.repository.js").then(
      ({ revokeAdminInvitation }) => revokeAdminInvitation(invitation.id),
    );

    throw new AppError("Unable to send admin invitation email.", 503);
  }

  res.status(201).json({
    success: true,
    message: "Admin invitation sent successfully.",
    data: {
      invitationId: invitation.id,
      email,
      expiresAt,
    },
  });
};
