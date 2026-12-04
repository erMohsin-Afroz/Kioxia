
import api from "../../../services/api";

export interface AdminFeedback {
  id: string;
  rating: number;
  category: string;
  message: string;
  createdAt: string;

  user: {
    id: string;
    name: string;
    email: string;
    mobile: string;
  };
}

export interface AdminFeedbackResult {
  feedbacks: AdminFeedback[];
  totalFeedback: number;
  averageRating: number | null;

  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface AdminFeedbackApiResponse {
  success: boolean;
  message?: string;
  data: AdminFeedbackResult;
}

interface DeleteFeedbackApiResponse {
  success: boolean;
  message: string;
  data?: {
    deletedFeedbackId: string;
  };
}

export const getAdminFeedback = async (
  page: number,
  limit: number,
  search: string,
  category: string,
  rating: string,
  signal?: AbortSignal,
): Promise<AdminFeedbackResult> => {
  const response = await api.get<AdminFeedbackApiResponse>(
    "/admin/feedback",
    {
      params: {
        page,
        limit,
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(category ? { category } : {}),
        ...(rating ? { rating } : {}),
      },
      signal,
      headers: {
        "Cache-Control": "no-store",
        Pragma: "no-cache",
      },
    },
  );

  return response.data.data;
};

export const deleteAdminFeedback = async (
  feedbackId: string,
): Promise<DeleteFeedbackApiResponse> => {
  const response = await api.delete<DeleteFeedbackApiResponse>(
    `/admin/feedback/${feedbackId}`,
  );

  return response.data;
};
