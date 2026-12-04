
import { z } from "zod";
import { emailSchema } from "./common.schema.js";

export const createAdminInvitationSchema = z.object({
  email: emailSchema,
});
