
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

export interface GuestPrefill {
  name: string;
  mobile: string;
  email: string;
  age: number;
  dateOfBirth: string;
  gender: string;
  address: AddressDetails;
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

interface GuestRegistrationResponse {
  success: boolean;
  code: string;
  message: string;
  data: {
    userId: string;
    registrationToken: string;
    nextStep: string;
  };
}

interface GuestLookupApiResponse {
  success: boolean;
  code: string;
  message: string;
  data: {
    invitationFound: boolean;
    maskedEmail: string | null;
  };
}

// Normalized response used by RegistrationPage and PersonalDetailsForm.
export interface GuestLookupResponse {
  invitationFound: boolean;
  maskedEmail: string | null;
}

interface CompleteRegistrationResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
  };
}

export interface OtpResponse {
  success: boolean;
  message: string;
  data?: {
    emailVerified?: boolean;
    nextStep?: string;
    role?: string;
    guestPrefill?: GuestPrefill | null;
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

/**
 * Check whether a guest invitation exists using name and mobile.
 * Only a masked email is returned before OTP verification.
 */
export const lookupGuestInvitation = async (
  name: string,
  mobile: string,
): Promise<GuestLookupResponse> => {
  const response = await api.post<GuestLookupApiResponse>(
    "/users/guest/lookup",
    {
      name: name.trim(),
      mobile: mobile.trim(),
    },
  );

  return {
    invitationFound: response.data.data.invitationFound,
    maskedEmail: response.data.data.maskedEmail,
  };
};

/**
 * Start guest registration using the existing invitation.
 * The invited email and personal details are taken from the backend.
 */
export const startGuestRegistration = async (
  name: string,
  mobile: string,
  password: string,
): Promise<GuestRegistrationResponse> => {
  const response = await api.post<GuestRegistrationResponse>(
    "/users/guest/register",
    {
      name: name.trim(),
      mobile: mobile.trim(),
      password,
    },
  );

  registrationToken = response.data.data.registrationToken;

  return response.data;
};

/**
 * Existing normal public registration flow.
 */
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

/**
 * Verify registration email OTP.
 * Guest personal and address details are returned after verification.
 */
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
