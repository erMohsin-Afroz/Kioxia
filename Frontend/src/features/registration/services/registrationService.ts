
import api from "../../../services/api";

import type { PersonalDetails } from "../components/PersonalDetailsForm";
import type { User } from "../../auth/services/authService";

export interface AddressDetails {
  addressLine1: string;
  addressLine2: string;
  landmark: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

interface RegistrationResponse {
  success: boolean;
  code: string;
  message: string;
  data: {
    userId: string;
    role: string;
    registrationToken: string;
    nextStep: string;
  };
}

interface CompleteRegistrationResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
  };
}

interface OtpResponse {
  success: boolean;
  message: string;
  data?: {
    emailVerified?: boolean;
    nextStep?: string;
  };
}

let registrationToken: string | null = null;

const registrationHeaders = () => {
  if (!registrationToken) {
    throw new Error(
      "Registration session expired. Please start registration again.",
    );
  }

  return {
    headers: {
      Authorization: `Bearer ${registrationToken}`,
    },
  };
};

export const registerPersonalDetails = async (
  details: PersonalDetails,
): Promise<RegistrationResponse> => {
  const response = await api.post<RegistrationResponse>(
    "/users/register",
    {
      name: details.name.trim(),
      mobile: details.mobile.trim(),
      email: details.email.trim().toLowerCase(),
      password: details.password,
      age: Number(details.age),
      dateOfBirth: details.dateOfBirth,
      gender: details.gender,
      role: details.role,
      ...(details.role === "ADMIN" &&
      details.adminBootstrapSecret.trim()
        ? { adminBootstrapSecret: details.adminBootstrapSecret }
        : {}),
      ...(details.role === "ADMIN" &&
      details.invitationToken.trim()
        ? { invitationToken: details.invitationToken.trim() }
        : {}),
    },
  );

  registrationToken = response.data.data.registrationToken;

  return response.data;
};

export const verifyRegistrationOtp = async (
  otp: string,
): Promise<OtpResponse> => {
  const response = await api.post<OtpResponse>(
    "/users/verify-registration-otp",
    { otp: otp.trim() },
    registrationHeaders(),
  );

  return response.data;
};

export const resendRegistrationOtp = async (): Promise<OtpResponse> => {
  const response = await api.post<OtpResponse>(
    "/users/resend-registration-otp",
    {},
    registrationHeaders(),
  );

  return response.data;
};

export const completeRegistration = async (
  address: AddressDetails,
): Promise<CompleteRegistrationResponse> => {
  const response = await api.post<CompleteRegistrationResponse>(
    "/users/complete",
    {
      addressLine1: address.addressLine1.trim(),
      addressLine2: address.addressLine2.trim(),
      landmark: address.landmark.trim(),
      city: address.city.trim(),
      state: address.state.trim(),
      postalCode: address.postalCode.trim(),
      country: address.country.trim(),
    },
    registrationHeaders(),
  );

  registrationToken = null;

  return response.data;
};

export const setRegistrationToken = (token: string): void => {
  registrationToken = token;
};

export const clearRegistrationSession = (): void => {
  registrationToken = null;
};
