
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
  verifyRegistrationOtp,
  resendRegistrationOtp,
  completeRegistration,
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

  const handlePersonalDetailsContinue = async (
    data: PersonalDetails,
  ) => {
    setPersonalDetails(data);
    setError("");
    setSuccessMessage("");

    try {
      setIsSubmitting(true);

      await registerPersonalDetails(data);

      setCurrentStep(2);
      setSuccessMessage(
        "Verification OTP has been sent to your email address.",
      );
    } catch (error: unknown) {
      setError(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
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

      await verifyRegistrationOtp(otp);

      setCurrentStep(3);
      setOtp("");
      setSuccessMessage("Email verified successfully.");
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
                <strong>{personalDetails.email}</strong>.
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
