
import {
  createGuestRecord,
  findGuestById,
  findGuestByMobileOrEmail,
  getGuestRecords,
  getAllGuestRecords,
  updateGuestRecord,
  deleteGuestRecord,
  type GuestInput,
} from "../repositories/guest.repository.js";

import { AppError } from "../utils/app-error.js";

const normalizeMobile = (value: string) =>
  value.replace(/[\s-]/g, "");

const normalizeEmail = (value: string) =>
  value.trim().toLowerCase();

export const addGuest = async (input: GuestInput) => {
  const data: GuestInput = {
    ...input,
    mobile: normalizeMobile(input.mobile),
    email: normalizeEmail(input.email),
    addressLine2: input.addressLine2 || null,
    landmark: input.landmark || null,
  };

  const duplicate = await findGuestByMobileOrEmail(
    data.mobile,
    data.email,
  );

  if (duplicate) {
    throw new AppError(
      duplicate.mobile === data.mobile
        ? "A guest with this mobile number already exists."
        : "A guest with this email address already exists.",
      409,
    );
  }

  try {
    return await createGuestRecord(data);
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      throw new AppError(
        "Guest with this mobile number or email already exists.",
        409,
      );
    }
    throw error;
  }
};

export const listGuests = (input: {
  page: number;
  limit: number;
  search: string;
  status: string;
}) => getGuestRecords(input);

export const exportGuests = (search: string) =>
  getAllGuestRecords(search);

export const editGuest = async (
  id: string,
  input: Partial<GuestInput>,
) => {
  const current = await findGuestById(id);

  if (!current) {
    throw new AppError("Guest not found.", 404);
  }

  const data: Partial<GuestInput> = {
    ...input,
    ...(input.mobile
      ? { mobile: normalizeMobile(input.mobile) }
      : {}),
    ...(input.email
      ? { email: normalizeEmail(input.email) }
      : {}),
  };

  if (data.mobile || data.email) {
    const duplicate = await findGuestByMobileOrEmail(
      data.mobile ?? current.mobile,
      data.email ?? current.email,
    );

    if (duplicate && duplicate.id !== id) {
      throw new AppError(
        "Another guest already uses this mobile number or email.",
        409,
      );
    }
  }

  if (current.status === "REGISTERED") {
    throw new AppError(
      "Registered guest details cannot be edited from Guest List.",
      409,
    );
  }

  try {
    return await updateGuestRecord(id, data);
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      throw new AppError(
        "Guest with this mobile number or email already exists.",
        409,
      );
    }
    throw error;
  }
};

export const removeGuest = async (id: string) => {
  const guest = await findGuestById(id);

  if (!guest) {
    throw new AppError("Guest not found.", 404);
  }

  if (guest.status === "REGISTERED" || guest.claimedUserId) {
    throw new AppError(
      "A registered or claimed guest cannot be deleted.",
      409,
    );
  }

  await deleteGuestRecord(id);
};

const parseCsv = (content: string): string[][] => {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  for (let i = 0; i < content.length; i += 1) {
    const char = content[i];

    if (char === '"') {
      if (quoted && content[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else {
        quoted = !quoted;
      }
    } else if (char === "," && !quoted) {
      row.push(cell.trim());
      cell = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && content[i + 1] === "\n") i += 1;
      row.push(cell.trim());
      if (row.some((value) => value !== "")) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }

  row.push(cell.trim());
  if (row.some((value) => value !== "")) rows.push(row);

  if (quoted) {
    throw new AppError("CSV contains an unclosed quoted field.", 400);
  }

  return rows;
};

const csvDate = (value: string): Date | null => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const importGuests = async (content: string) => {
  const rows = parseCsv(content.replace(/^\uFEFF/, ""));

  if (rows.length < 2) {
    throw new AppError("CSV must contain a header and at least one row.", 400);
  }

  const headers = rows[0].map((header) =>
    header.trim().toLowerCase().replace(/[\s_-]+/g, ""),
  );

  const required = [
    "fullname",
    "mobilenumber",
    "email",
    "dateofbirth",
    "age",
    "gender",
    "addressline1",
    "city",
    "state",
    "postalcode",
    "country",
  ];

  const indexes = new Map(headers.map((header, index) => [header, index]));
  const missing = required.filter((header) => !indexes.has(header));

  if (missing.length) {
    throw new AppError(
      `Missing CSV columns: ${missing.join(", ")}`,
      400,
    );
  }

  const get = (row: string[], key: string) =>
    row[indexes.get(key)!]?.trim() ?? "";

  const imported: GuestInput[] = [];
  const errors: Array<{ row: number; reason: string }> = [];
  const seenMobiles = new Set<string>();
  const seenEmails = new Set<string>();

  for (let i = 1; i < rows.length; i += 1) {
    const row = rows[i];

    try {
      const mobile = normalizeMobile(get(row, "mobilenumber"));
      const email = normalizeEmail(get(row, "email"));
      const dateOfBirth = csvDate(get(row, "dateofbirth"));
      const age = Number(get(row, "age"));

      const record: GuestInput = {
        name: get(row, "fullname"),
        mobile,
        email,
        dateOfBirth: dateOfBirth ?? new Date(0),
        age,
        gender: get(row, "gender"),
        addressLine1: get(row, "addressline1"),
        addressLine2: get(row, "addressline2") || null,
        landmark: get(row, "landmark") || null,
        city: get(row, "city"),
        state: get(row, "state"),
        postalCode: get(row, "postalcode"),
        country: get(row, "country"),
      };

      if (
        !record.name ||
        !/^[0-9]{10,15}$/.test(mobile) ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        !dateOfBirth ||
        !Number.isInteger(age) ||
        age < 1 ||
        age > 120 ||
        !record.gender ||
        !record.addressLine1 ||
        !record.city ||
        !record.state ||
        !record.postalCode ||
        !record.country
      ) {
        throw new Error("One or more required fields are invalid.");
      }

      if (seenMobiles.has(mobile) || seenEmails.has(email)) {
        throw new Error("Duplicate mobile number or email in CSV.");
      }

      const existing = await findGuestByMobileOrEmail(mobile, email);

      if (existing) {
        throw new Error("Mobile number or email already exists.");
      }

      seenMobiles.add(mobile);
      seenEmails.add(email);
      imported.push(record);
    } catch (error) {
      errors.push({
        row: i + 1,
        reason:
          error instanceof Error
            ? error.message
            : "Invalid row.",
      });
    }
  }

  let importedCount = 0;

  for (const record of imported) {
    try {
      await createGuestRecord(record);
      importedCount += 1;
    } catch {
      errors.push({
        row: 0,
        reason: `Could not import ${record.email}; it may be a duplicate.`,
      });
    }
  }

  return {
    totalRows: rows.length - 1,
    imported: importedCount,
    failed: errors.length,
    errors,
  };
};
