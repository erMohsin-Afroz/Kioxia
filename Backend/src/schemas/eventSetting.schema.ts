import { z } from "zod";

export const updateEventSettingsSchema = z.object({
  eventDateTime: z
    .string()
    .datetime({
      offset: true,
      message: "Please provide a valid event date and time.",
    }),
});

export type UpdateEventSettingsInput = z.infer<
  typeof updateEventSettingsSchema
>;