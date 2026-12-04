
import { Router } from "express";

import {
  getMyAddress,
  updateMyAddress,
} from "../controllers/address.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { updateAddressSchema } from "../schemas/address.schema.js";

const router = Router();

router.get(
  "/me",
  authenticate,
  getMyAddress,
);

router.patch(
  "/me",
  authenticate,
  validate(updateAddressSchema),
  updateMyAddress,
);

export default router;
