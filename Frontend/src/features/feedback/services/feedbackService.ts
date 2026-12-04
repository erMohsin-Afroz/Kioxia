import api from "../../../services/api";

export type FeedbackCategory =
  | "Event"
  | "Venue"
  | "Food"
  | "Organization"
  | "Other";

export interface SubmitFeedbackPayload {
  rating: number;
  category: FeedbackCategory;
  message: string;
}

export interface FeedbackResponse {
  success: boolean;
  message: string;
  data: {
    feedback: {
      id: string;
      rating: number;
      category: string;
      message: string;
      createdAt: string;
    };
  };
}

export const submitFeedback = async (
  payload: SubmitFeedbackPayload,
): Promise<FeedbackResponse> => {
  const response = await api.post<FeedbackResponse>(
    "/feedback",
    payload,
  );

  return response.data;
};