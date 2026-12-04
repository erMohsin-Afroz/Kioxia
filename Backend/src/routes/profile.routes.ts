
import { Router } from "express";

import {
  getMyProfile,
  updateMyProfile,
} from "../controllers/profile.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { updateProfileSchema } from "../schemas/profile.schema.js";

const router = Router();

router.get(
  "/me",
  authenticate,
  getMyProfile,
);

router.patch(
  "/me",
  authenticate,
  validate(updateProfileSchema),
  updateMyProfile,
);

export default router;
