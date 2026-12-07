
export interface RegisteredAdminUser {
  id: string;
  name: string;
  email: string;
  mobile: string;
  createdAt: string;
  emailVerifiedAt: string | null;
}

export interface UserAddress {
  addressLine1: string;
  addressLine2: string | null;
  landmark: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface UserFeedback {
  id: string;
  rating: number;
  category: string;
  message: string;
  createdAt: string;
}

export interface RegisteredUserDetails
  extends RegisteredAdminUser {
  age: number;
  dateOfBirth: string;
  gender: string;
  role: string;
  registrationStatus: string;
  address: UserAddress | null;
  feedbacks: UserFeedback[];
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface RegisteredUsersResult {
  users: RegisteredAdminUser[];

  totalRegisteredUsers: number;

  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ?? ""
).replace(/\/$/, "");

const parseResponse = async <T>(
  response: Response,
): Promise<T> => {
  const result = await response.json() as ApiResponse<T>;

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Something went wrong.",
    );
  }

  return result.data;
};

export const getRegisteredUsers = async (
  page: number,
  limit: number,
  search: string,
  signal?: AbortSignal,
): Promise<RegisteredUsersResult> => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (search.trim()) {
    params.set("search", search.trim());
  }

  const response = await fetch(
    `${API_BASE_URL}/admin/users?${params.toString()}`,
    {
      method: "GET",
      credentials: "include",
      headers: {
        Accept: "application/json",
      },
      signal,
    },
  );

  return parseResponse<RegisteredUsersResult>(response);
};

export const getRegisteredUserDetails = async (
  userId: string,
): Promise<RegisteredUserDetails> => {
  const response = await fetch(
    `${API_BASE_URL}/admin/users/${encodeURIComponent(userId)}`,
    {
      method: "GET",
      credentials: "include",
      headers: {
        Accept: "application/json",
      },
    },
  );

  const result = await parseResponse<{
    user: RegisteredUserDetails;
  }>(response);

  return result.user;
};

export const deleteRegisteredUser = async (
  userId: string,
): Promise<void> => {
  const response = await fetch(
    `${API_BASE_URL}/admin/users/${encodeURIComponent(userId)}`,
    {
      method: "DELETE",
      credentials: "include",
      headers: {
        Accept: "application/json",
      },
    },
  );

  await parseResponse<{
    deletedUserId: string;
  }>(response);
};


export const exportRegisteredUsersCsv = async (
  search: string,
): Promise<Blob> => {
  const params = new URLSearchParams();

  if (search.trim()) {
    params.set("search", search.trim());
  }

  const query = params.toString();

  const response = await fetch(
    `${API_BASE_URL}/admin/users/export${query ? `?${query}` : ""}`,
    {
      method: "GET",
      credentials: "include",
      headers: {
        Accept: "text/csv",
      },
    },
  );

  if (!response.ok) {
    let message = "Unable to export registered users.";

    try {
      const result = await response.json() as {
        message?: string;
      };

      message = result.message || message;
    } catch {
      // Keep the default error message.
    }

    throw new Error(message);
  }

  return response.blob();
};
