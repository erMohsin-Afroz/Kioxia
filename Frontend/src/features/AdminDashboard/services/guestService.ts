
import api from "../../../services/api";

export type GuestStatus = "INVITED" | "REGISTERED";

export interface Guest {
  id: string;
  name: string;
  mobile: string;
  email: string;
  age: number;
  dateOfBirth: string;
  gender: string;
  addressLine1: string;
  addressLine2: string | null;
  landmark: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  status: GuestStatus;
  claimedUserId?: string | null;
  registeredAt?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface GuestInput {
  name: string;
  mobile: string;
  email: string;
  age: number;
  dateOfBirth: string;
  gender: string;
  addressLine1: string;
  addressLine2: string;
  landmark: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface GuestListResult {
  totalGuests: number;
  registeredGuests: number;
  filteredTotal: number;
  guests: Guest[];
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

const parseError = (error: unknown): never => {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error
  ) {
    const response = (
      error as {
        response?: {
          data?: {
            message?: string;
          };
        };
      }
    ).response;

    throw new Error(
      response?.data?.message || "Something went wrong.",
    );
  }

  if (error instanceof Error) {
    throw error;
  }

  throw new Error("Something went wrong.");
};

export const getGuests = async (
  page: number,
  limit: number,
  search: string,
  status: string,
): Promise<GuestListResult> => {
  try {
    const response = await api.get<
      ApiResponse<Partial<GuestListResult> & Record<string, unknown>>
    >("/admin/guests", {
      params: {
        page,
        limit,
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(status ? { status } : {}),
      },
    });

    const payload = response.data.data;

    const guestRecords = Array.isArray(payload.guests)
      ? (payload.guests as Guest[])
      : [];

    const total = Number(
      payload.filteredTotal ??
        payload.total ??
        payload.totalCount ??
        payload.totalGuests ??
        guestRecords.length,
    );

    return {
      totalGuests: Number(payload.totalGuests ?? total ?? 0),
      registeredGuests: Number(payload.registeredGuests ?? 0),
      filteredTotal: Number.isFinite(total)
        ? total
        : guestRecords.length,
      guests: guestRecords,
    };
  } catch (error) {
    return parseError(error);
  }
};

export const createGuest = async (
  data: GuestInput,
): Promise<Guest> => {
  try {
    const response = await api.post<ApiResponse<{ guest: Guest }>>(
      "/admin/guests",
      data,
    );

    return response.data.data.guest;
  } catch (error) {
    return parseError(error);
  }
};

export const updateGuest = async (
  id: string,
  data: Partial<GuestInput>,
): Promise<Guest> => {
  try {
    const response = await api.patch<ApiResponse<{ guest: Guest }>>(
      `/admin/guests/${encodeURIComponent(id)}`,
      data,
    );

    return response.data.data.guest;
  } catch (error) {
    return parseError(error);
  }
};

export const deleteGuest = async (
  id: string,
): Promise<void> => {
  try {
    await api.delete(`/admin/guests/${encodeURIComponent(id)}`);
  } catch (error) {
    return parseError(error);
  }
};

export const exportGuestsCsv = async (
  search: string,
): Promise<Blob> => {
  try {
    const response = await api.get("/admin/guests/export", {
      params: search.trim()
        ? { search: search.trim() }
        : {},
      responseType: "blob",
      headers: {
        Accept: "text/csv",
      },
    });

    return response.data as Blob;
  } catch (error) {
    return parseError(error);
  }
};

export interface GuestImportResult {
  importedCount: number;
  failedRows?: Array<{
    row: number;
    reason: string;
  }>;
  errors?: string[];
}

export const importGuestsCsv = async (
  csv: string,
): Promise<GuestImportResult> => {
  try {
    const response = await api.post<
      ApiResponse<GuestImportResult>
    >("/admin/guests/import", { csv });

    return response.data.data;
  } catch (error) {
    return parseError(error);
  }
};
