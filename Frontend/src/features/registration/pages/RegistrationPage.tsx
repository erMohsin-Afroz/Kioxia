
import { useState } from "react";
import axios from "axios";

import type { User } from "../../auth/services/authService";

import PersonalDetailsForm, {
  type PersonalDetails,
} from "../components/PersonalDetailsForm";

import AddressDetailsForm, {
  type AddressDetails,
} from "../components/AddressDetailsForm";

import {
  registerPersonalDetails,
  lookupGuestInvitation,
  startGuestRegistration,
  verifyRegistrationOtp,
  resendRegistrationOtp,
  completeRegistration,
  type GuestPrefill,
} from "../services/registrationService";

import "../Registration.css";

interface RegistrationPageProps {
  onRegistrationComplete?: (user: User) => void;
  initialStep?: 1 | 2;
}

const initialPersonalDetails: PersonalDetails = {
  name: "",
  mobile: "",
  email: "",
  password: "",
  age: "",
  dateOfBirth: "",
  gender: "",
  role: "USER",
  adminBootstrapSecret: "",
  invitationToken: "",
};

const initialAddressDetails: AddressDetails = {
  addressLine1: "",
  addressLine2: "",
  landmark: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
};

function RegistrationPage({
  onRegistrationComplete,
  initialStep = 1,
}: RegistrationPageProps) {
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(
    initialStep === 2 ? 3 : 1,
  );

  const [personalDetails, setPersonalDetails] =
    useState<PersonalDetails>(initialPersonalDetails);

  const [addressDetails, setAddressDetails] =
    useState<AddressDetails>(initialAddressDetails);

  const [isGuestRegistration, setIsGuestRegistration] =
    useState(false);

  const [guestMaskedEmail, setGuestMaskedEmail] = useState("");

  const [otp, setOtp] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const getErrorMessage = (error: unknown): string => {
    if (axios.isAxiosError(error)) {
      return (
        error.response?.data?.message ||
        "Something went wrong. Please try again."
      );
    }

    if (error instanceof Error) return error.message;

    return "Something went wrong. Please try again.";
  };

  const handleGuestLookup = async (
    name: string,
    mobile: string,
  ) => {
    const result = await lookupGuestInvitation(name, mobile);

    setIsGuestRegistration(result.invitationFound);
    setGuestMaskedEmail(result.maskedEmail || "");

    return {
      invitationFound: result.invitationFound,
      maskedEmail: result.maskedEmail,
    };
  };

  const handlePersonalDetailsContinue = async (
    data: PersonalDetails,
  ) => {
    setPersonalDetails(data);
    setError("");
    setSuccessMessage("");

    try {
      setIsSubmitting(true);

      if (isGuestRegistration) {
        await startGuestRegistration(
          data.name,
          data.mobile,
          data.password,
        );

        setCurrentStep(2);
        setSuccessMessage(
          "Guest registration started. Verification OTP has been sent to your registered email address.",
        );
      } else {
        await registerPersonalDetails(data);

        setCurrentStep(2);
        setSuccessMessage(
          "Verification OTP has been sent to your email address.",
        );
      }
    } catch (error: unknown) {
      setError(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const normalizeGuestPrefill = (
    prefill: GuestPrefill,
  ): {
    personal: PersonalDetails;
    address: AddressDetails;
  } => {
    const dateOfBirth = prefill.dateOfBirth
      ? prefill.dateOfBirth.slice(0, 10)
      : "";

    return {
      personal: {
        ...personalDetails,
        name: prefill.name || personalDetails.name,
        mobile: prefill.mobile || personalDetails.mobile,
        email: prefill.email || personalDetails.email,
        age:
          prefill.age !== null && prefill.age !== undefined
            ? String(prefill.age)
            : personalDetails.age,
        dateOfBirth,
        gender: prefill.gender || personalDetails.gender,
        role: "USER",
      },
      address: {
        addressLine1: prefill.address?.addressLine1 ?? "",
        addressLine2: prefill.address?.addressLine2 ?? "",
        landmark: prefill.address?.landmark ?? "",
        city: prefill.address?.city ?? "",
        state: prefill.address?.state ?? "",
        postalCode: prefill.address?.postalCode ?? "",
        country: prefill.address?.country ?? "India",
      },
    };
  };

  const handleVerifyOtp = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setError("");
    setSuccessMessage("");

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      setIsSubmitting(true);

      const result = await verifyRegistrationOtp(otp);

      if (isGuestRegistration && result.data?.guestPrefill) {
        const prefill = normalizeGuestPrefill(
          result.data.guestPrefill,
        );

        setPersonalDetails(prefill.personal);
        setAddressDetails(prefill.address);

        setSuccessMessage(
          "Email verified successfully. Your invited personal and address details have been filled automatically.",
        );
      } else {
        setSuccessMessage("Email verified successfully.");
      }

      setCurrentStep(3);
      setOtp("");
    } catch (error: unknown) {
      setError(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    setError("");
    setSuccessMessage("");

    try {
      setIsResending(true);

      const result = await resendRegistrationOtp();

      setSuccessMessage(result.message);
      setOtp("");
    } catch (error: unknown) {
      setError(getErrorMessage(error));
    } finally {
      setIsResending(false);
    }
  };

  const handleAddressDetailsSubmit = async (
    data: AddressDetails,
  ) => {
    setAddressDetails(data);
    setError("");
    setSuccessMessage("");

    try {
      setIsSubmitting(true);

      const result = await completeRegistration(data);

      onRegistrationComplete?.(result.data.user);
    } catch (error: unknown) {
      setError(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const stepTitle = {
    1: "Enter your personal details",
    2: "Verify your email address",
    3: "Enter your address details",
  };

  const verificationEmail = isGuestRegistration
    ? guestMaskedEmail
    : personalDetails.email;

  return (
    <main className="registration-page">
      <div className="registration-container">
        <div className="registration-branding">
          <div className="kioxia-logo">
            KIO<span className="kioxia-x">X</span>IA
          </div>
          <p className="kioxia-tagline">KONNECT</p>
        </div>

        <section className="registration-card">
          <div className="registration-header">
            <h1>Registration</h1>
            <p>{stepTitle[currentStep]}</p>
          </div>

          <div className="registration-progress">
            {[1, 2, 3].map((step) => (
              <div
                className={`registration-progress-step ${
                  currentStep >= step ? "active" : ""
                }`}
                key={step}
              >
                <span>{step}</span>
                <p>
                  {step === 1
                    ? "Personal Details"
                    : step === 2
                      ? "Email OTP"
                      : "Address Details"}
                </p>
              </div>
            ))}
          </div>

          {error && (
            <p className="registration-error" role="alert">
              {error}
            </p>
          )}

          {successMessage && (
            <p className="registration-success" role="status">
              {successMessage}
            </p>
          )}

          {currentStep === 1 && (
            <PersonalDetailsForm
              initialData={personalDetails}
              onContinue={handlePersonalDetailsContinue}
              onLookupGuest={handleGuestLookup}
              isSubmitting={isSubmitting}
            />
          )}

          {currentStep === 2 && (
            <form
              className="registration-form"
              onSubmit={handleVerifyOtp}
            >
              <p className="registration-hint">
                Enter the 6-digit OTP sent to{" "}
                <strong>{verificationEmail || "your registered email"}</strong>.
              </p>

              <div className="registration-field">
                <label htmlFor="registration-otp">
                  Email OTP <span>*</span>
                </label>

                <input
                  id="registration-otp"
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(event) =>
                    setOtp(
                      event.target.value.replace(/\D/g, "").slice(0, 6),
                    )
                  }
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  disabled={isSubmitting}
                />
              </div>

              <button
                type="submit"
                className="registration-continue-button"
                disabled={isSubmitting || otp.length !== 6}
              >
                {isSubmitting ? "Verifying..." : "Verify Email"}
              </button>

              <div className="registration-actions">
                <button
                  type="button"
                  className="registration-back-button"
                  onClick={() => {
                    setError("");
                    setSuccessMessage("");
                    setCurrentStep(1);
                  }}
                  disabled={isSubmitting || isResending}
                >
                  Back
                </button>

                <button
                  type="button"
                  className="registration-resend-button"
                  onClick={handleResendOtp}
                  disabled={isSubmitting || isResending}
                >
                  {isResending ? "Sending..." : "Resend OTP"}
                </button>
              </div>
            </form>
          )}

          {currentStep === 3 && (
            <AddressDetailsForm
              initialData={addressDetails}
              onBack={() => {
                setError("");
                setSuccessMessage("");
                setCurrentStep(2);
              }}
              onSubmit={handleAddressDetailsSubmit}
              isSubmitting={isSubmitting}
            />
          )}
        </section>
      </div>
    </main>
  );
}

export default RegistrationPage;
