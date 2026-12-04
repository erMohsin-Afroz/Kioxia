
export interface RegisteredUser {
  id: string;
  name: string;
  email: string | null;
  mobile: string | null;
  createdAt: string;
}

export interface RegistrationDay {
  date: string;
  count: number;
}

export interface UpcomingBirthday {
  id: string;
  name: string;
  dateOfBirth: string;
  nextBirthday: string;
  daysUntilBirthday: number;
}

export interface DashboardData {
  totalRegistrations: number;
  marketingOptIns: number | null;
  feedbackResponses: number | null;
  averageRating: number | null;
  ratingDistribution: {
    rating: number;
    count: number;
  }[];
  registrationsLast7Days: RegistrationDay[];
  registrations: RegisteredUser[];
  upcomingBirthdays: UpcomingBirthday[];
}

interface DashboardApiResponse {
  success: boolean;
  data: DashboardData;
  message?: string;
}

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ?? ""
).replace(/\/$/, "");

export const getDashboardData = async (): Promise<DashboardData> => {
  const response = await fetch(
    `${API_BASE_URL}/admin/dashboard`,
    {
      method: "GET",
      credentials: "include",
      headers: {
        Accept: "application/json",
      },
    },
  );

  const result = await response.json() as DashboardApiResponse;

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Unable to load dashboard data.",
    );
  }

  return result.data;
};
