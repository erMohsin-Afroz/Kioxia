
import { Router } from "express";

import {
  registerPersonalDetails,
  completeRegistration,
  resumeRegistration,
  verifyRegistrationEmailOtp,
  resendRegistrationEmailOtp,
} from "../controllers/registration.controller.js";

import {
  startGuestRegistration,
} from "../controllers/guest-registration.controller.js";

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
import {
  guestRegistrationStartSchema,
} from "../schemas/guest-registration.schema.js";

const router = Router();

// Invited guest registration.
router.post(
  "/guest/register",
  validate(guestRegistrationStartSchema),
  startGuestRegistration,
);

// Existing public registration.
router.post(
  "/register",
  validate(personalDetailsSchema),
  registerPersonalDetails,
);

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
