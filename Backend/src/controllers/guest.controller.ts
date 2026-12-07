
import type { Request, Response } from "express";
import { AppError } from "../utils/app-error.js";

import {
  addGuest,
  listGuests,
  exportGuests,
  editGuest,
  removeGuest,
  importGuests,
} from "../services/guest.service.js";

const escapeCsvCell = (value: unknown): string => {
  let cell =
    value === null || value === undefined
      ? ""
      : value instanceof Date
        ? value.toISOString()
        : String(value);

  if (/^[\s]*[=+\-@]/.test(cell)) {
    cell = `'${cell}`;
  }

  return `"${cell.replace(/"/g, '""')}"`;
};

export const createAdminGuest = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const guest = await addGuest(req.body);

  res.status(201).json({
    success: true,
    message: "Guest added successfully.",
    data: { guest },
  });
};

export const getAdminGuests = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const page = Number(req.query.page ?? 1);
  const limit = Math.min(Number(req.query.limit ?? 10), 100);
  const search =
    typeof req.query.search === "string"
      ? req.query.search.trim().slice(0, 100)
      : "";
  const status =
    typeof req.query.status === "string"
      ? req.query.status.trim().toUpperCase()
      : "";

  if (!Number.isInteger(page) || page < 1) {
    throw new AppError("Page must be a positive integer.", 400);
  }

  if (!Number.isInteger(limit) || limit < 1) {
    throw new AppError("Limit must be a positive integer.", 400);
  }

  if (status && !["INVITED", "REGISTERED"].includes(status)) {
    throw new AppError("Invalid guest status.", 400);
  }

  const result = await listGuests({
    page,
    limit,
    search,
    status,
  });

  res.status(200).json({
    success: true,
    data: {
      guests: result.guests,
      statistics: {
        totalGuests: result.totalGuests,
        registeredGuests: result.registeredGuests,
      },
      pagination: {
        page,
        limit,
        total: result.filteredTotal,
        totalPages: Math.ceil(result.filteredTotal / limit),
      },
    },
  });
};

export const exportAdminGuestsCsv = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const search =
    typeof req.query.search === "string"
      ? req.query.search.trim().slice(0, 100)
      : "";

  const guests = await exportGuests(search);

  const headers = [
    "Guest ID", "Full Name", "Mobile Number", "Email",
    "Date of Birth", "Age", "Gender", "Address Line 1",
    "Address Line 2", "Landmark", "City", "State",
    "Postal Code", "Country", "Status", "Created At",
    "Registered At",
  ];

  const rows = guests.map((guest) => [
    guest.id, guest.name, guest.mobile, guest.email,
    guest.dateOfBirth, guest.age, guest.gender,
    guest.addressLine1, guest.addressLine2, guest.landmark,
    guest.city, guest.state, guest.postalCode, guest.country,
    guest.status, guest.createdAt, guest.registeredAt,
  ]);

  const csv = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) => row.map(escapeCsvCell).join(",")),
  ].join("\r\n");

  const date = new Date().toISOString().slice(0, 10);

  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="KIOXIA_KONNECT_Guests_${date}.csv"`,
  );

  res.status(200).send("\uFEFF" + csv);
};

export const importAdminGuestsCsv = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const result = await importGuests(req.body.csv);

  res.status(200).json({
    success: true,
    message: "CSV import processed.",
    data: result,
  });
};

export const updateAdminGuest = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const id = Array.isArray(req.params.id)
    ? req.params.id[0]
    : req.params.id;

  if (!id) {
    throw new AppError("Guest ID is required.", 400);
  }

  const guest = await editGuest(id, req.body);

  res.status(200).json({
    success: true,
    message: "Guest updated successfully.",
    data: { guest },
  });
};

export const deleteAdminGuest = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const id = Array.isArray(req.params.id)
    ? req.params.id[0]
    : req.params.id;

  if (!id) {
    throw new AppError("Guest ID is required.", 400);
  }

  await removeGuest(id);

  res.status(200).json({
    success: true,
    message: "Guest deleted successfully.",
  });
};
