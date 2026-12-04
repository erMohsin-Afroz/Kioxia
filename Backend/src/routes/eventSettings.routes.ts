import { Router } from "express";

import {
  getPublicEventSettings,
} from "../controllers/eventSetting.controller.js";

const router = Router();

// Public event settings for Homepage countdown.
router.get("/", getPublicEventSettings);

export default router;