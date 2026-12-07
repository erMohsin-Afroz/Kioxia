import { Router } from "express";

import {
  getAdminDashboard,
  getAdminUsers,
  exportAdminUsersCsv,
  getAdminUserDetails,
  getAdminFeedback,
  deleteAdminUser,
  deleteAdminFeedback,
} from "../controllers/admin.controller.js";

import {
  getAdminEventSettings,
  updateAdminEventSettings,
} from "../controllers/eventSetting.controller.js";

import {
  authenticate,
  requireAdmin,
} from "../middleware/auth.middleware.js";

import { validate } from "../middleware/validate.middleware.js";

import {
  updateEventSettingsSchema,
} from "../schemas/eventSetting.schema.js";

const router = Router();

// All admin endpoints require authenticated ADMIN access.
router.use(authenticate, requireAdmin);

// Dashboard
router.get("/dashboard", getAdminDashboard);

// Registered users
router.get("/users", getAdminUsers);

router.get("/users/export", exportAdminUsersCsv);

// User details
router.get("/users/:id", getAdminUserDetails);

// Feedback
router.get("/feedback", getAdminFeedback);

// Delete feedback
router.delete("/feedback/:id", deleteAdminFeedback);

// Permanent delete user
router.delete("/users/:id", deleteAdminUser);

// -----------------------------------------------------
// EVENT SETTINGS
// -----------------------------------------------------

// Get current event date and time.
router.get("/event-timer", getAdminEventSettings);

// Update event date and time.
router.put(
  "/event-timer",
  validate(updateEventSettingsSchema),
  updateAdminEventSettings,
);

export default router;