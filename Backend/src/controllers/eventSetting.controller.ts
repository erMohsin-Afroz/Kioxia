import type { Request, Response } from "express";

import {
  getEventSettingsRecord,
  updateEventSettingsRecord,
} from "../repositories/eventSetting.repository.js";

import { AppError } from "../utils/app-error.js";

// -----------------------------------------------------
// PUBLIC EVENT SETTINGS
// GET /api/v1/event-settings
// Used by Homepage countdown.
// -----------------------------------------------------

export const getPublicEventSettings = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  const settings = await getEventSettingsRecord();

  res.setHeader("Cache-Control", "no-store");

  res.status(200).json({
    success: true,
    message: "Event settings fetched successfully.",

    data: {
      eventDateTime: settings.eventDateTime.toISOString(),
      updatedAt: settings.updatedAt.toISOString(),
    },
  });
};

// -----------------------------------------------------
// ADMIN GET EVENT SETTINGS
// GET /api/v1/admin/event-settings
// -----------------------------------------------------

export const getAdminEventSettings = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  const settings = await getEventSettingsRecord();

  res.setHeader("Cache-Control", "no-store");

  res.status(200).json({
    success: true,
    message: "Event settings fetched successfully.",

    data: {
      eventDateTime: settings.eventDateTime.toISOString(),
      updatedAt: settings.updatedAt.toISOString(),
    },
  });
};

// -----------------------------------------------------
// ADMIN UPDATE EVENT SETTINGS
// PUT /api/v1/admin/event-settings
// -----------------------------------------------------

export const updateAdminEventSettings = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { eventDateTime } = req.body as {
    eventDateTime?: string;
  };

  if (
    typeof eventDateTime !== "string" ||
    !eventDateTime.trim()
  ) {
    throw new AppError(
      "Event date and time are required.",
      400,
    );
  }

  const parsedDate = new Date(eventDateTime);

  if (Number.isNaN(parsedDate.getTime())) {
    throw new AppError(
      "Please provide a valid event date and time.",
      400,
    );
  }

  const settings = await updateEventSettingsRecord(
    parsedDate,
  );

  res.setHeader("Cache-Control", "no-store");

  res.status(200).json({
    success: true,
    message: "Event date and time updated successfully.",

    data: {
      eventDateTime: settings.eventDateTime.toISOString(),
      updatedAt: settings.updatedAt.toISOString(),
    },
  });
};