
import { Router } from "express";

import {
  registerPersonalDetails,
  completeRegistration,
  resumeRegistration,
  verifyRegistrationEmailOtp,
  resendRegistrationEmailOtp,
} from "../controllers/registration.controller.js";

import {
  lookupGuestInvitation,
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
  guestRegistrationLookupSchema,
  guestRegistrationStartSchema,
} from "../schemas/guest-registration.schema.js";

const router = Router();

// Check whether a guest invitation exists.
router.post(
  "/guest/lookup",
  validate(guestRegistrationLookupSchema),
  lookupGuestInvitation,
);

// Start invited guest registration.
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
