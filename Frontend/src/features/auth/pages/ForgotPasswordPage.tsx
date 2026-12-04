
import { useState } from "react";
import axios from "axios";
import { Eye, EyeOff, ArrowLeft, Mail, ShieldCheck, LockKeyhole } from "lucide-react";

import "./forgotpassword.css";

import {
  forgotPassword,
  verifyPasswordResetOtp,
  resetPassword,
} from "../services/authService";

interface ForgotPasswordPageProps {
  onBackToLogin: () => void;
}

type ResetStep = "EMAIL" | "OTP" | "PASSWORD" | "SUCCESS";

function ForgotPasswordPage({
  onBackToLogin,
}: ForgotPasswordPageProps) {
  const [step, setStep] = useState<ResetStep>("EMAIL");

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [resetChallengeToken, setResetChallengeToken] = useState("");
  const [resetToken, setResetToken] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const getErrorMessage = (error: unknown): string => {
    if (axios.isAxiosError(error)) {
      return (
        error.response?.data?.message ||
        "Something went wrong. Please try again."
      );
    }

    if (error instanceof Error) {
      return error.message;
    }

    return "Something went wrong. Please try again.";
  };

  const handleSendOtp = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    setError("");
    setSuccessMessage("");

    try {
      setIsSubmitting(true);

      const result = await forgotPassword(email);

      setResetChallengeToken(
        result.data.resetChallengeToken,
      );

      setStep("OTP");
      setSuccessMessage(result.message);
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

      const result = await verifyPasswordResetOtp(
        resetChallengeToken,
        otp,
      );

      setResetToken(result.data.resetToken);
      setStep("PASSWORD");
      setSuccessMessage("OTP verified successfully.");
    } catch (error: unknown) {
      setError(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    setError("");
    setSuccessMessage("");

    if (newPassword.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (newPassword.length > 128) {
      setError("Password cannot exceed 128 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setIsSubmitting(true);

      const result = await resetPassword(
        resetToken,
        newPassword,
        confirmPassword,
      );

      setStep("SUCCESS");
      setSuccessMessage(result.message);

      setOtp("");
      setNewPassword("");
      setConfirmPassword("");
      setResetToken("");
      setResetChallengeToken("");
    } catch (error: unknown) {
      setError(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBack = () => {
    setError("");
    setSuccessMessage("");

    if (step === "OTP") {
      setOtp("");
      setResetChallengeToken("");
      setStep("EMAIL");
      return;
    }

    if (step === "PASSWORD") {
      setOtp("");
      setResetToken("");
      setStep("OTP");
      return;
    }

    onBackToLogin();
  };

  const getHeading = () => {
    switch (step) {
      case "EMAIL":
        return "Forgot Password?";
      case "OTP":
        return "Verify Email";
      case "PASSWORD":
        return "Reset Password";
      case "SUCCESS":
        return "Password Updated";
    }
  };

  return (
    <main className="login-page">
      <div className="login-container">
        <div className="login-branding">
          <div className="kioxia-logo">
            KIO<span className="kioxia-x">X</span>IA
          </div>
          <p className="kioxia-tagline">KONNECT</p>
        </div>

        <section className="login-card forgot-password-card">
          <h1 className="login-heading">{getHeading()}</h1>

          {step === "EMAIL" && (
            <form
              onSubmit={handleSendOtp}
              className="login-form"
            >
              <div className="forgot-password-icon">
                <Mail size={25} />
              </div>

              <p className="forgot-password-description">
                Enter your registered email address. We will
                send you a password reset verification code.
              </p>

              <div className="login-field">
                <label htmlFor="reset-email">
                  Email Address <span className="required-star">*</span>
                </label>

                <input
                  id="reset-email"
                  type="email"
                  placeholder="Enter your registered email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  maxLength={254}
                  required
                  disabled={isSubmitting}
                />
              </div>

              {error && (
                <p className="login-error" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="login-continue-button"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Sending..." : "Send OTP"}
              </button>
            </form>
          )}

          {step === "OTP" && (
            <form
              onSubmit={handleVerifyOtp}
              className="login-form"
            >
              <div className="forgot-password-icon">
                <ShieldCheck size={25} />
              </div>

              <p className="forgot-password-description">
                Enter the 6-digit password reset code sent to
                your registered email address.
              </p>

              <div className="login-field">
                <label htmlFor="reset-otp">
                  Verification Code <span className="required-star">*</span>
                </label>

                <input
                  id="reset-otp"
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

              {successMessage && (
                <p className="login-success" role="status">
                  {successMessage}
                </p>
              )}

              {error && (
                <p className="login-error" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="login-continue-button"
                disabled={isSubmitting || otp.length !== 6}
              >
                {isSubmitting ? "Verifying..." : "Verify OTP"}
              </button>
            </form>
          )}

          {step === "PASSWORD" && (
            <form
              onSubmit={handleResetPassword}
              className="login-form"
            >
              <div className="forgot-password-icon">
                <LockKeyhole size={25} />
              </div>

              <p className="forgot-password-description">
                Create a new password for your KIOXIA KONNECT
                account.
              </p>

              <div className="login-field">
                <label htmlFor="new-password">
                  New Password <span className="required-star">*</span>
                </label>

                <div className="login-password-wrapper">
                  <input
                    id="new-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(event) =>
                      setNewPassword(event.target.value)
                    }
                    autoComplete="new-password"
                    maxLength={128}
                    required
                    disabled={isSubmitting}
                  />

                  <button
                    type="button"
                    className="login-password-toggle"
                    onClick={() =>
                      setShowPassword((previous) => !previous)
                    }
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    disabled={isSubmitting}
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              <div className="login-field">
                <label htmlFor="confirm-password">
                  Confirm Password <span className="required-star">*</span>
                </label>

                <div className="login-password-wrapper">
                  <input
                    id="confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(event) =>
                      setConfirmPassword(event.target.value)
                    }
                    autoComplete="new-password"
                    maxLength={128}
                    required
                    disabled={isSubmitting}
                  />

                  <button
                    type="button"
                    className="login-password-toggle"
                    onClick={() =>
                      setShowConfirmPassword((previous) => !previous)
                    }
                    aria-label={
                      showConfirmPassword
                        ? "Hide password"
                        : "Show password"
                    }
                    disabled={isSubmitting}
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              <p className="forgot-password-hint">
                Password must contain 8 to 128 characters.
              </p>

              {error && (
                <p className="login-error" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="login-continue-button"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Updating..." : "Reset Password"}
              </button>
            </form>
          )}

          {step === "SUCCESS" && (
            <div className="forgot-password-success">
              <div className="forgot-password-success-icon">
                <ShieldCheck size={32} />
              </div>

              <p className="login-success">
                Your password has been reset successfully.
              </p>

              <p className="forgot-password-description">
                All existing sessions and trusted devices have
                been revoked. Please login again with your new
                password and verify your device.
              </p>

              <button
                type="button"
                className="login-continue-button"
                onClick={onBackToLogin}
              >
                Back to Login
              </button>
            </div>
          )}

          {step !== "SUCCESS" && (
            <button
              type="button"
              className="forgot-password-back"
              onClick={handleBack}
              disabled={isSubmitting}
            >
              <ArrowLeft size={15} />
              {step === "EMAIL" ? "Back to Login" : "Go Back"}
            </button>
          )}
        </section>
      </div>
    </main>
  );
}

export default ForgotPasswordPage;
