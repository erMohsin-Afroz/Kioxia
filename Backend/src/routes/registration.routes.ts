
import { Router } from "express";

import {
  registerPersonalDetails,
  completeRegistration,
  resumeRegistration,
  verifyRegistrationEmailOtp,
  resendRegistrationEmailOtp,
} from "../controllers/registration.controller.js";

import {
  authenticateRegistration,
  authenticateRegistrationToken,
} from "../middleware/registration.middleware.js";

import { validate } from "../middleware/validate.middleware.js";

import {
  personalDetailsSchema,
  addressSchema,
  verifyRegistrationOtpSchema,
} from "../schemas/registration.schema.js";

import { resumeRegistrationSchema } from "../schemas/auth.schema.js";

const router = Router();

router.post("/register", validate(personalDetailsSchema), registerPersonalDetails);

router.post(
  "/verify-registration-otp",
  authenticateRegistrationToken,
  validate(verifyRegistrationOtpSchema),
  verifyRegistrationEmailOtp,
);

router.post(
  "/resend-registration-otp",
  authenticateRegistrationToken,
  resendRegistrationEmailOtp,
);

router.post(
  "/resume-registration",
  validate(resumeRegistrationSchema),
  resumeRegistration,
);

router.post(
  "/complete",
  authenticateRegistration,
  validate(addressSchema),
  completeRegistration,
);

export default router;
