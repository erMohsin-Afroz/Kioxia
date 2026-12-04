
import { useState } from "react";
import axios from "axios";
import { Eye, EyeOff } from "lucide-react";

import "./loginpage.css";

import {
  loginUser,
  verifyLoginOtp,
  resendLoginOtp,
  type User,
} from "../services/authService";

interface LoginPageProps {
  onLoginSuccess: (user: User) => void;
  onNewUserRegistration: () => void;
  onResumeRegistration: (registrationToken: string) => void;
  onForgotPassword?: () => void;
}

function LoginPage({
  onLoginSuccess,
  onNewUserRegistration,
  onResumeRegistration,
  onForgotPassword,
}: LoginPageProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [otp, setOtp] = useState("");
  const [loginChallengeToken, setLoginChallengeToken] = useState("");

  const [isOtpStep, setIsOtpStep] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [showPassword, setShowPassword] = useState(false);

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

  const handleLogin = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    setError("");
    setSuccessMessage("");

    try {
      setIsSubmitting(true);

      const result = await loginUser(email, password);

      if (result.code === "REGISTRATION_INCOMPLETE") {
        const token = result.data?.registrationToken;

        if (token) {
          onResumeRegistration(token);
          return;
        }

        setError("Unable to resume registration.");
        return;
      }

      if (
        result.code === "LOGIN_SUCCESS" &&
        result.data?.user
      ) {
        onLoginSuccess(result.data.user);
        return;
      }

      if (
        result.code === "LOGIN_OTP_REQUIRED" &&
        result.data?.loginChallengeToken
      ) {
        setLoginChallengeToken(
          result.data.loginChallengeToken,
        );

        setIsOtpStep(true);

        setSuccessMessage(
          "A verification code has been sent to your registered email.",
        );

        return;
      }

      setError(result.message || "Unable to login.");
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

      const result = await verifyLoginOtp(
        loginChallengeToken,
        otp,
      );

      onLoginSuccess(result.data.user);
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

      const result = await resendLoginOtp(loginChallengeToken);

      setSuccessMessage(result.message);
      setOtp("");
    } catch (error: unknown) {
      setError(getErrorMessage(error));
    } finally {
      setIsResending(false);
    }
  };

  const handleBackToLogin = () => {
    setIsOtpStep(false);
    setLoginChallengeToken("");
    setOtp("");
    setError("");
    setSuccessMessage("");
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

        <section className="login-card">
          <h1 className="login-heading">
            {isOtpStep ? "Verify Email" : "Login"}
          </h1>

          {!isOtpStep ? (
            <form onSubmit={handleLogin} className="login-form">
              <div className="login-field">
                <label htmlFor="email">
                  Email Address <span className="required-star">*</span>
                </label>

                <input
                  id="email"
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  maxLength={254}
                  required
                  disabled={isSubmitting}
                />
              </div>

              <div className="login-field">
                <label htmlFor="password">
                  Password <span className="required-star">*</span>
                </label>

                <div className="login-password-wrapper">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="current-password"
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
                    aria-pressed={showPassword}
                    disabled={isSubmitting}
                  >
                    {showPassword ? (
                      <EyeOff size={19} strokeWidth={1.8} />
                    ) : (
                      <Eye size={19} strokeWidth={1.8} />
                    )}
                  </button>
                </div>

                <div className="login-forgot-password">
                  <button
                    type="button"
                    onClick={onForgotPassword}
                    disabled={isSubmitting}
                  >
                    Forgot Password?
                  </button>
                </div>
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
                {isSubmitting ? "Please wait..." : "Login"}
              </button>

              <p className="login-registration-link">
                New user?{" "}
                <button
                  type="button"
                  onClick={onNewUserRegistration}
                  disabled={isSubmitting}
                >
                  Register here
                </button>
              </p>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="login-form">
              <p className="login-otp-description">
                Enter the 6-digit verification code sent to your
                registered email address.
              </p>

              <div className="login-field">
                <label htmlFor="login-otp">
                  Email Verification Code{" "}
                  <span className="required-star">*</span>
                </label>

                <input
                  id="login-otp"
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

              {error && (
                <p className="login-error" role="alert">
                  {error}
                </p>
              )}

              {successMessage && (
                <p className="login-success" role="status">
                  {successMessage}
                </p>
              )}

              <button
                type="submit"
                className="login-continue-button"
                disabled={isSubmitting || otp.length !== 6}
              >
                {isSubmitting ? "Verifying..." : "Verify OTP"}
              </button>

              <p className="login-registration-link">
                Didn't receive the code?{" "}
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={isResending || isSubmitting}
                >
                  {isResending ? "Sending..." : "Resend OTP"}
                </button>
              </p>

              <p className="login-registration-link">
                <button
                  type="button"
                  onClick={handleBackToLogin}
                  disabled={isSubmitting}
                >
                  Back to Login
                </button>
              </p>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}

export default LoginPage;
