
import api from "../../../services/api";

export interface EventTimer {
  eventDateTime: string;
  updatedAt: string;
}

interface EventTimerApiResponse {
  success: boolean;
  message?: string;
  data: EventTimer;
}

// Public API: Homepage countdown
export const getPublicEventTimer = async (): Promise<EventTimer> => {
  const response = await api.get<EventTimerApiResponse>(
    "/event-timer",
    {
      headers: {
        "Cache-Control": "no-store",
        Pragma: "no-cache",
      },
    },
  );

  if (!response.data.success) {
    throw new Error(
      response.data.message || "Unable to load event timer.",
    );
  }

  return response.data.data;
};

// Admin API: Get saved event date and time
export const getAdminEventTimer = async (): Promise<EventTimer> => {
  const response = await api.get<EventTimerApiResponse>(
    "/admin/event-timer",
    {
      headers: {
        "Cache-Control": "no-store",
        Pragma: "no-cache",
      },
    },
  );

  if (!response.data.success) {
    throw new Error(
      response.data.message || "Unable to load event timer settings.",
    );
  }

  return response.data.data;
};

// Admin API: Update event date and time
export const updateAdminEventTimer = async (
  eventDateTime: string,
): Promise<EventTimer> => {
  const response = await api.put<EventTimerApiResponse>(
    "/admin/event-timer",
    {
      eventDateTime,
    },
  );

  if (!response.data.success) {
    throw new Error(
      response.data.message || "Unable to update event timer.",
    );
  }

  return response.data.data;
};
