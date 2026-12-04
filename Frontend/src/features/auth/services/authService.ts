
import api from "../../../services/api";

export interface User {
  id: string;
  name: string;
  mobile: string;
  email: string;
  age: number;
  dateOfBirth: string;
  gender: string;
  role?: "ADMIN" | "USER";
  registrationStatus: string;
  createdAt?: string;
}

export interface LoginResponse {
  success: boolean;
  code?: string;
  message: string;
  data?: {
    user?: User;
    otpRequired?: boolean;
    loginChallengeToken?: string;
    registrationToken?: string;
    nextStep?: string;
  };
}

export interface ForgotPasswordResponse {
  success: boolean;
  message: string;
  data: {
    resetChallengeToken: string;
  };
}

export interface VerifyPasswordResetOtpResponse {
  success: boolean;
  message: string;
  data: {
    resetToken: string;
  };
}

interface OtpVerificationResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    otpRequired: boolean;
    trustedDeviceExpiresAt?: string;
  };
}

interface CurrentUserResponse {
  success: boolean;
  data: {
    user: User;
  };
}

export const loginUser = async (
  email: string,
  password: string,
): Promise<LoginResponse> => {
  const response = await api.post<LoginResponse>("/auth/login", {
    email: email.trim().toLowerCase(),
    password,
  });

  return response.data;
};

export const verifyLoginOtp = async (
  loginChallengeToken: string,
  otp: string,
): Promise<OtpVerificationResponse> => {
  const response = await api.post<OtpVerificationResponse>(
    "/auth/verify-login-otp",
    {
      loginChallengeToken,
      otp: otp.trim(),
    },
  );

  return response.data;
};

export const resendLoginOtp = async (
  loginChallengeToken: string,
): Promise<{ success: boolean; message: string }> => {
  const response = await api.post(
    "/auth/resend-login-otp",
    { loginChallengeToken },
  );

  return response.data;
};

export const logoutUser = async (): Promise<void> => {
  await api.post("/auth/logout");
};

export const getCurrentUser = async (): Promise<User> => {
  const response = await api.get<CurrentUserResponse>(
    "/auth/me",
    {
      headers: {
        "Cache-Control": "no-store",
        Pragma: "no-cache",
      },
    },
  );

  return response.data.data.user;
};

export const restoreSession = async (): Promise<User | null> => {
  try {
    return await getCurrentUser();
  } catch {
    return null;
  }
};

export const forgotPassword = async (
  email: string,
): Promise<ForgotPasswordResponse> => {
  const response = await api.post<ForgotPasswordResponse>(
    "/auth/forgot-password",
    {
      email: email.trim().toLowerCase(),
    },
  );

  return response.data;
};

export const verifyPasswordResetOtp = async (
  resetChallengeToken: string,
  otp: string,
): Promise<VerifyPasswordResetOtpResponse> => {
  const response = await api.post<VerifyPasswordResetOtpResponse>(
    "/auth/verify-password-reset-otp",
    {
      resetChallengeToken,
      otp: otp.trim(),
    },
  );

  return response.data;
};

export const resetPassword = async (
  resetToken: string,
  newPassword: string,
  confirmPassword: string,
): Promise<{ success: boolean; message: string }> => {
  const response = await api.post(
    "/auth/reset-password",
    {
      resetToken,
      newPassword,
      confirmPassword,
    },
  );

  return response.data;
};