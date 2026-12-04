
import { sendEmail } from "../services/email.service.js";

const recipient = "mohsinafroz90@gmail.com";

try {
  const result = await sendEmail({
    to: recipient,
    subject: "KIOXIA KONNECT - Email Configuration Test",

    text: `
Hello!

This is a test email from KIOXIA KONNECT.

Your Gmail SMTP integration is working successfully.

Regards,
KIOXIA KONNECT Team
    `,

    html: `
      <div style="font-family: Arial, sans-serif; padding: 24px;">
        <h2 style="color: #2563eb;">KIOXIA KONNECT</h2>
        <p>Hello!</p>
        <p>
          Your Gmail SMTP integration is working successfully.
        </p>
        <p>Regards,<br/>KIOXIA KONNECT Team</p>
      </div>
    `,
  });

  console.log("Email sent successfully!");
  console.log("Message ID:", result.messageId);
  console.log("Accepted:", result.accepted);
  console.log("Rejected:", result.rejected);
} catch (error) {
  console.error("Email sending failed:");

  if (error instanceof Error) {
    console.error(error.message);
  }

  process.exitCode = 1;
}
