
import { Router } from "express";

import { createAdminInvitationRequest } from "../controllers/admin-invitation.controller.js";
import { authenticate, requireAdmin } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { createAdminInvitationSchema } from "../schemas/admin-invitation.schema.js";

const router = Router();

router.post(
  "/",
  authenticate,
  requireAdmin,
  validate(createAdminInvitationSchema),
  createAdminInvitationRequest,
);

export default router;
