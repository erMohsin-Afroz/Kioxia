
import type { Request, Response } from "express";

import { AppError } from "../utils/app-error.js";

import {
  getAdminDashboardData,
} from "../services/admin.service.js";

import {
  getAdminUsersRecords,
  getAdminUsersExportRecords,
  getAdminUserRecordById,
  getAdminFeedbackRecords,
  permanentlyDeleteAdminUser,
  permanentlyDeleteAdminFeedback,
} from "../repositories/admin.repository.js";

// -----------------------------------------------------
// DASHBOARD
// GET /api/v1/admin/dashboard
// -----------------------------------------------------

export const getAdminDashboard = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  const dashboardData = await getAdminDashboardData();

  res.setHeader("Cache-Control", "no-store");

  res.status(200).json({
    success: true,
    message: "Admin dashboard data fetched successfully.",
    data: dashboardData,
  });
};

// -----------------------------------------------------
// REGISTERED USERS LIST
// GET /api/v1/admin/users
// -----------------------------------------------------

export const getAdminUsers = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const pageValue = Number(req.query.page ?? 1);
  const limitValue = Number(req.query.limit ?? 10);

  if (!Number.isInteger(pageValue) || pageValue < 1) {
    throw new AppError(
      "Page must be a positive integer.",
      400,
    );
  }

  if (!Number.isInteger(limitValue) || limitValue < 1) {
    throw new AppError(
      "Limit must be a positive integer.",
      400,
    );
  }

  const page = pageValue;
  const limit = Math.min(limitValue, 50);

  const search =
    typeof req.query.search === "string"
      ? req.query.search.trim().slice(0, 100)
      : "";

  const result = await getAdminUsersRecords({
    page,
    limit,
    search,
  });

  res.setHeader("Cache-Control", "no-store");

  res.status(200).json({
    success: true,
    message: "Registered users fetched successfully.",
    data: {
      users: result.users.map((user) => ({
        ...user,
        createdAt: user.createdAt.toISOString(),
        emailVerifiedAt:
          user.emailVerifiedAt?.toISOString() ?? null,
      })),

      totalRegisteredUsers: result.totalRegisteredUsers,

      pagination: {
        page,
        limit,
        total: result.filteredTotal,
        totalPages: Math.ceil(
          result.filteredTotal / limit,
        ),
      },
    },
  });
};


// -----------------------------------------------------
// EXPORT ALL REGISTERED USERS AS CSV
// GET /api/v1/admin/users/export
// -----------------------------------------------------

const escapeCsvCell = (value: unknown): string => {
  let cell = value === null || value === undefined
    ? ""
    : String(value);

  // Prevent spreadsheet formula injection.
  if (/^[\s]*[=+\-@]/.test(cell)) {
    cell = `'${cell}`;
  }

  // Escape double quotes and wrap the value.
  return `"${cell.replace(/"/g, '""')}"`;
};

export const exportAdminUsersCsv = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const search =
    typeof req.query.search === "string"
      ? req.query.search.trim().slice(0, 100)
      : "";

  const users = await getAdminUsersExportRecords({
    search,
  });

  const headers = [
    "User ID",
    "Name",
    "Email",
    "Mobile",
    "Age",
    "Date of Birth",
    "Gender",
    "Address Line 1",
    "Address Line 2",
    "Landmark",
    "City",
    "State",
    "Postal Code",
    "Country",
    "Role",
    "Registration Status",
    "Email Verified At",
    "Registered On",
  ];

  const rows = users.map((user) => {
    const address = user.address;

    return [
      user.id,
      user.name,
      user.email,
      user.mobile,
      user.age,
      user.dateOfBirth.toISOString(),
      user.gender,
      address?.addressLine1 ?? "",
      address?.addressLine2 ?? "",
      address?.landmark ?? "",
      address?.city ?? "",
      address?.state ?? "",
      address?.postalCode ?? "",
      address?.country ?? "",
      user.role,
      user.registrationStatus,
      user.emailVerifiedAt?.toISOString() ?? "",
      user.createdAt.toISOString(),
    ];
  });

  const csvContent = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) =>
      row.map(escapeCsvCell).join(","),
    ),
  ].join("\r\n");

  // UTF-8 BOM for Microsoft Excel compatibility.
  const csvWithBom = "\uFEFF" + csvContent;

  const date = new Date().toISOString().slice(0, 10);

  res.setHeader(
    "Content-Type",
    "text/csv; charset=utf-8",
  );

  res.setHeader(
    "Content-Disposition",
    `attachment; filename="KIOXIA_KONNECT_Registrations_${date}.csv"`,
  );

  res.setHeader("Cache-Control", "no-store");

  res.status(200).send(csvWithBom);
};


// -----------------------------------------------------
// REGISTERED USER DETAILS
// GET /api/v1/admin/users/:id
// -----------------------------------------------------

export const getAdminUserDetails = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { id } = req.params;

  if (typeof id !== "string" || !id.trim()) {
    throw new AppError("Valid user ID is required.", 400);
  }

  const user = await getAdminUserRecordById(id);

  if (!user) {
    throw new AppError(
      "Registered user not found.",
      404,
    );
  }

  res.setHeader("Cache-Control", "no-store");

  res.status(200).json({
    success: true,
    message: "User details fetched successfully.",
    data: {
      user: {
        ...user,
        dateOfBirth: user.dateOfBirth.toISOString(),
        createdAt: user.createdAt.toISOString(),
        emailVerifiedAt:
          user.emailVerifiedAt?.toISOString() ?? null,

        feedbacks: user.feedbacks.map((feedback) => ({
          ...feedback,
          createdAt: feedback.createdAt.toISOString(),
        })),
      },
    },
  });
};

// -----------------------------------------------------
// ADMIN FEEDBACK LIST
// GET /api/v1/admin/feedback
// -----------------------------------------------------

export const getAdminFeedback = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const pageValue = Number(req.query.page ?? 1);
  const limitValue = Number(req.query.limit ?? 10);

  if (!Number.isInteger(pageValue) || pageValue < 1) {
    throw new AppError(
      "Page must be a positive integer.",
      400,
    );
  }

  if (!Number.isInteger(limitValue) || limitValue < 1) {
    throw new AppError(
      "Limit must be a positive integer.",
      400,
    );
  }

  const page = pageValue;
  const limit = Math.min(limitValue, 50);

  const search =
    typeof req.query.search === "string"
      ? req.query.search.trim().slice(0, 100)
      : "";

  const category =
    typeof req.query.category === "string"
      ? req.query.category.trim().slice(0, 50)
      : "";

  let rating: number | null = null;

  if (
    req.query.rating !== undefined &&
    req.query.rating !== ""
  ) {
    const parsedRating = Number(req.query.rating);

    if (
      !Number.isInteger(parsedRating) ||
      parsedRating < 1 ||
      parsedRating > 5
    ) {
      throw new AppError(
        "Rating must be an integer between 1 and 5.",
        400,
      );
    }

    rating = parsedRating;
  }

  const result = await getAdminFeedbackRecords({
    page,
    limit,
    search,
    category,
    rating,
  });

  res.setHeader("Cache-Control", "no-store");

  res.status(200).json({
    success: true,
    message: "Feedback records fetched successfully.",

    data: {
      feedbacks: result.feedbacks.map((feedback) => ({
        ...feedback,
        createdAt: feedback.createdAt.toISOString(),
      })),

      totalFeedback: result.totalFeedback,
      averageRating: result.averageRating,

      pagination: {
        page,
        limit,
        total: result.filteredTotal,
        totalPages: Math.ceil(
          result.filteredTotal / limit,
        ),
      },
    },
  });
};

// -----------------------------------------------------
// PERMANENTLY DELETE REGISTERED USER
// DELETE /api/v1/admin/users/:id
// -----------------------------------------------------

export const deleteAdminUser = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { id } = req.params;

  if (typeof id !== "string" || !id.trim()) {
    throw new AppError("Valid user ID is required.", 400);
  }

  const result = await permanentlyDeleteAdminUser(id);

  if (result.count === 0) {
    throw new AppError(
      "Registered user not found or already deleted.",
      404,
    );
  }

  res.setHeader("Cache-Control", "no-store");

  res.status(200).json({
    success: true,
    message: "User and associated records permanently deleted.",
    data: {
      deletedUserId: id,
    },
  });
};


// -----------------------------------------------------
// PERMANENTLY DELETE FEEDBACK
// DELETE /api/v1/admin/feedback/:id
// -----------------------------------------------------

export const deleteAdminFeedback = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { id } = req.params;

  if (typeof id !== "string" || !id.trim()) {
    throw new AppError("Valid feedback ID is required.", 400);
  }

  const result = await permanentlyDeleteAdminFeedback(id);

  if (result.count === 0) {
    throw new AppError(
      "Feedback not found or already deleted.",
      404,
    );
  }

  res.setHeader("Cache-Control", "no-store");

  res.status(200).json({
    success: true,
    message: "Feedback deleted successfully.",
    data: {
      deletedFeedbackId: id,
    },
  });
};
