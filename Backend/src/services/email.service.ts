
import nodemailer from "nodemailer";
import { env } from "../config/env.js";

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_SECURE,
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },
});

export interface SendEmailOptions {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

export const verifySmtpConnection = async (): Promise<void> => {
  await transporter.verify();
};

export const sendEmail = async ({
  to,
  subject,
  text,
  html,
}: SendEmailOptions) => {
  const result = await transporter.sendMail({
    from: env.SMTP_FROM,
    to,
    subject,
    text,
    ...(html ? { html } : {}),
  });

  return {
    messageId: result.messageId,
    accepted: result.accepted,
    rejected: result.rejected,
  };
};

export type OtpEmailPurpose =
  | "REGISTRATION"
  | "LOGIN"
  | "EMAIL_CHANGE"
  | "PASSWORD_RESET";

const purposeLabels: Record<OtpEmailPurpose, string> = {
  REGISTRATION: "email verification",
  LOGIN: "login verification",
  EMAIL_CHANGE: "email change verification",
  PASSWORD_RESET: "password reset verification",
};

export const sendOtpEmail = async (
  email: string,
  otp: string,
  purpose: OtpEmailPurpose,
): Promise<void> => {
  const purposeLabel = purposeLabels[purpose];
  const expiryMinutes = env.OTP_EXPIRY_MINUTES;

  await sendEmail({
    to: email,
    subject:
      purpose === "PASSWORD_RESET"
        ? "KIOXIA KONNECT - Password Reset OTP"
        : "KIOXIA KONNECT - Your verification code",

    text: `
Hello,

Your KIOXIA KONNECT ${purposeLabel} code is:

${otp}

This code expires in ${expiryMinutes} minutes.

For your security:
- Do not share this code with anyone.
- KIOXIA KONNECT will never ask you to share your OTP.
- If you did not request this code, you can ignore this email.

Regards,
KIOXIA KONNECT Team
    `,

    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>KIOXIA KONNECT Verification</title>
</head>
<body style="margin:0;padding:24px;background:#f4f4f5;font-family:Arial,sans-serif;">
  <div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:12px;padding:32px;">
    <h2 style="margin:0 0 8px;color:#18181b;">KIOXIA KONNECT</h2>

    <p style="color:#52525b;font-size:15px;line-height:1.6;">
      Use the following code for your ${purposeLabel}.
    </p>

    <div style="margin:28px 0;padding:20px;background:#f4f4f5;border-radius:10px;text-align:center;">
      <div style="font-size:32px;font-weight:700;letter-spacing:8px;color:#18181b;">
        ${otp}
      </div>
    </div>

    <p style="color:#52525b;font-size:14px;">
      This code expires in <strong>${expiryMinutes} minutes</strong>.
    </p>

    <p style="color:#71717a;font-size:13px;line-height:1.6;">
      Never share this code with anyone. If you did not request it,
      you can safely ignore this email.
    </p>

    <hr style="border:0;border-top:1px solid #e4e4e7;margin:24px 0;" />

    <p style="margin:0;color:#a1a1aa;font-size:12px;">
      KIOXIA KONNECT Team
    </p>
  </div>
</body>
</html>
    `,
  });
};
