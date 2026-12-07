
import { Router } from "express";

import {
  createAdminGuest,
  getAdminGuests,
  exportAdminGuestsCsv,
  importAdminGuestsCsv,
  updateAdminGuest,
  deleteAdminGuest,
} from "../controllers/guest.controller.js";

import {
  authenticate,
  requireAdmin,
} from "../middleware/auth.middleware.js";

import { validate } from "../middleware/validate.middleware.js";

import {
  createGuestSchema,
  updateGuestSchema,
  importGuestsSchema,
} from "../schemas/guest.schema.js";

const router = Router();

router.use(authenticate, requireAdmin);

router.get("/", getAdminGuests);
router.get("/export", exportAdminGuestsCsv);

router.post(
  "/import",
  validate(importGuestsSchema),
  importAdminGuestsCsv,
);

router.post(
  "/",
  validate(createGuestSchema),
  createAdminGuest,
);

router.patch(
  "/:id",
  validate(updateGuestSchema),
  updateAdminGuest,
);

router.delete("/:id", deleteAdminGuest);

export default router;
