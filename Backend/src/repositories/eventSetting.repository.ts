import { prisma } from "../config/database.js";

// -----------------------------------------------------
// DEFAULT EVENT DATE
// 10 January 2027, 7:00 PM IST
// Stored in UTC: 10 January 2027, 1:30 PM UTC
// -----------------------------------------------------

const DEFAULT_EVENT_DATE = new Date(
  "2027-01-10T13:30:00.000Z",
);

const EVENT_SETTING_ID = "main";

// -----------------------------------------------------
// GET EVENT SETTINGS
// Creates the default record if it does not exist.
// -----------------------------------------------------

export const getEventSettingsRecord = async () => {
  return prisma.eventSetting.upsert({
    where: {
      id: EVENT_SETTING_ID,
    },

    create: {
      id: EVENT_SETTING_ID,
      eventDateTime: DEFAULT_EVENT_DATE,
    },

    update: {},
  });
};

// -----------------------------------------------------
// UPDATE EVENT SETTINGS
// -----------------------------------------------------

export const updateEventSettingsRecord = async (
  eventDateTime: Date,
) => {
  return prisma.eventSetting.upsert({
    where: {
      id: EVENT_SETTING_ID,
    },

    create: {
      id: EVENT_SETTING_ID,
      eventDateTime,
    },

    update: {
      eventDateTime,
    },
  });
};