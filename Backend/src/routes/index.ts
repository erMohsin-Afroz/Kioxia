
import { Router } from "express";

import authRoutes from "./auth.routes.js";
import registrationRoutes from "./registration.routes.js";
import profileRoutes from "./profile.routes.js";
import addressRoutes from "./address.routes.js";
import feedbackRoutes from "./feedback.routes.js";
import adminInvitationRoutes from "./admin-invitation.routes.js";
import adminRoutes from "./admin.routes.js";
import eventSettingsRoutes from "./eventSettings.routes.js";
import guestRoutes from "./guest.routes.js";

const router = Router();

router.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Backend is running successfully.",
  });
});

router.use("/auth", authRoutes);
router.use("/users", registrationRoutes);
router.use("/users", profileRoutes);
router.use("/addresses", addressRoutes);
router.use("/feedback", feedbackRoutes);
router.use("/admin-invitations", adminInvitationRoutes);
router.use("/admin", adminRoutes);
router.use("/admin/guests", guestRoutes);

// Public event settings for homepage countdown.
router.use("/event-timer", eventSettingsRoutes);

export default router;
