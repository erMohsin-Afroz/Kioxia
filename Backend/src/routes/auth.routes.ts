import { Router } from "express";

import {
  login,
  verifyLoginOtp,
  resendLoginOtp,
  refreshAccessToken,
  logout,
  logoutAllDevices,
  getCurrentUser,
  forgotPassword,
  verifyPasswordResetOtp,
  resetPassword,
} from "../controllers/auth.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

import {
  loginSchema,
  verifyLoginOtpSchema,
  resendLoginOtpSchema,
  forgotPasswordSchema,
  verifyPasswordResetOtpSchema,
  resetPasswordSchema,
} from "../schemas/auth.schema.js";

const router = Router();

router.post("/login", validate(loginSchema), login);

router.post(
  "/verify-login-otp",
  validate(verifyLoginOtpSchema),
  verifyLoginOtp,
);

router.post(
  "/resend-login-otp",
  validate(resendLoginOtpSchema),
  resendLoginOtp,
);

// Forgot password
router.post(
  "/forgot-password",
  validate(forgotPasswordSchema),
  forgotPassword,
);

router.post(
  "/verify-password-reset-otp",
  validate(verifyPasswordResetOtpSchema),
  verifyPasswordResetOtp,
);

router.post(
  "/reset-password",
  validate(resetPasswordSchema),
  resetPassword,
);

// Existing routes
router.post("/refresh", authenticate, refreshAccessToken);
router.post("/logout", logout);
router.post("/logout-all", authenticate, logoutAllDevices);
router.get("/me", authenticate, getCurrentUser);

export default router;