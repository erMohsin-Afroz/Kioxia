
import { verifySmtpConnection } from "../services/email.service.js";

try {
  await verifySmtpConnection();

  console.log("SMTP connection verified successfully!");
  console.log("Gmail authentication is working.");
} catch (error) {
  console.error("SMTP connection verification failed.");

  if (error instanceof Error) {
    console.error(error.message);
  }

  process.exitCode = 1;
}
