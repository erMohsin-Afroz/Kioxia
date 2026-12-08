
import { useState } from "react";

export interface PersonalDetails {
  name: string;
  mobile: string;
  email: string;
  password: string;
  age: string;
  dateOfBirth: string;
  gender: string;
  role: "USER" | "ADMIN";
  adminBootstrapSecret: string;
  invitationToken: string;
}

interface GuestLookupResult {
  invitationFound: boolean;
  maskedEmail?: string | null;
}

interface PersonalDetailsFormProps {
  initialData: PersonalDetails;
  onContinue: (data: PersonalDetails) => void | Promise<void>;
  onLookupGuest: (
    name: string,
    mobile: string,
  ) => Promise<GuestLookupResult>;
  isSubmitting?: boolean;
}

function PersonalDetailsForm({
  initialData,
  onContinue,
  onLookupGuest,
  isSubmitting = false,
}: PersonalDetailsFormProps) {
  const [formData, setFormData] =
    useState<PersonalDetails>(initialData);

  const [isGuest, setIsGuest] = useState(false);
  const [isCheckingInvitation, setIsCheckingInvitation] =
    useState(false);
  const [maskedEmail, setMaskedEmail] = useState("");
  const [lookupMessage, setLookupMessage] = useState("");
  const [lookupError, setLookupError] = useState("");

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (name === "name" || name === "mobile") {
      setIsGuest(false);
      setMaskedEmail("");
      setLookupMessage("");
      setLookupError("");
    }
  };

  const handleDateChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const dateOfBirth = event.target.value;
    let age = "";

    if (dateOfBirth) {
      const [year, month, day] = dateOfBirth
        .split("-")
        .map(Number);

      const today = new Date();
      const birthDate = new Date(year, month - 1, day);

      let calculatedAge =
        today.getFullYear() - birthDate.getFullYear();

      const hasBirthdayPassed =
        today.getMonth() > birthDate.getMonth() ||
        (today.getMonth() === birthDate.getMonth() &&
          today.getDate() >= birthDate.getDate());

      if (!hasBirthdayPassed) calculatedAge--;

      age = calculatedAge >= 0 ? String(calculatedAge) : "";
    }

    setFormData((previous) => ({
      ...previous,
      dateOfBirth,
      age,
    }));
  };

  const handleGuestLookup = async () => {
    setLookupError("");
    setLookupMessage("");

    const name = formData.name.trim();
    const mobile = formData.mobile.replace(/\D/g, "");

    if (name.length < 2) {
      setLookupError("Please enter your full name first.");
      return;
    }

    // Validate Indian mobile number before calling the API.
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      setLookupError(
        "Please enter a valid 10-digit mobile number.",
      );
      return;
    }

    try {
      setIsCheckingInvitation(true);

      const result = await onLookupGuest(name, mobile);

      if (result.invitationFound) {
        setIsGuest(true);
        setMaskedEmail(result.maskedEmail || "");
        setLookupMessage(
          "Guest invitation found. Set your password to continue.",
        );
      } else {
        setIsGuest(false);
        setMaskedEmail("");
        setLookupMessage(
          "No guest invitation found. You can continue with normal registration.",
        );
      }
    } catch (error: unknown) {
      setIsGuest(false);
      setMaskedEmail("");

      setLookupError(
        error instanceof Error
          ? error.message
          : "Unable to check invitation. Please try again.",
      );
    } finally {
      setIsCheckingInvitation(false);
    }
  };

  const handleSubmit = (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (isSubmitting || isCheckingInvitation) return;

    onContinue(formData);
  };

  const today = new Date();

  const maxDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  return (
    <form className="registration-form" onSubmit={handleSubmit}>
      <div className="registration-fields-grid">
        <div className="registration-field">
          <label htmlFor="registration-name">
            Full Name <span>*</span>
          </label>

          <input
            id="registration-name"
            name="name"
            type="text"
            placeholder="Enter your full name"
            value={formData.name}
            onChange={handleChange}
            autoComplete="name"
            minLength={2}
            maxLength={100}
            required
            disabled={isSubmitting || isCheckingInvitation}
          />
        </div>

        <div className="registration-field">
          <label htmlFor="registration-mobile">
            Mobile Number <span>*</span>
          </label>

          <input
            id="registration-mobile"
            name="mobile"
            type="tel"
            inputMode="numeric"
            placeholder="Enter 10-digit mobile number"
            value={formData.mobile}
            onChange={handleChange}
            autoComplete="tel"
            minLength={10}
            maxLength={10}
            required
            disabled={isSubmitting || isCheckingInvitation}
          />
        </div>

        {!isGuest && (
          <div className="registration-field registration-field-full">
            <button
              type="button"
              className="registration-continue-button"
              onClick={handleGuestLookup}
              disabled={isSubmitting || isCheckingInvitation}
            >
              {isCheckingInvitation
                ? "Checking Invitation..."
                : "Check Guest Invitation"}
            </button>
          </div>
        )}

        {lookupError && (
          <p
            className="registration-error registration-field-full"
            role="alert"
          >
            {lookupError}
          </p>
        )}

        {lookupMessage && (
          <p
            className="registration-success registration-field-full"
            role="status"
          >
            {lookupMessage}
          </p>
        )}

        {isGuest && maskedEmail && (
          <p className="registration-hint registration-field-full">
            Your verification OTP will be sent to{" "}
            <strong>{maskedEmail}</strong>.
          </p>
        )}

        <div className="registration-field registration-field-full">
          <label htmlFor="registration-password">
            Password <span>*</span>
          </label>

          <input
            id="registration-password"
            name="password"
            type="password"
            placeholder="Minimum 12 characters"
            value={formData.password}
            onChange={handleChange}
            autoComplete="new-password"
            minLength={12}
            maxLength={128}
            required
            disabled={isSubmitting}
          />

          <small className="registration-hint">
            Include uppercase, lowercase, number and special character.
          </small>
        </div>

        {!isGuest && (
          <>
            <div className="registration-field registration-field-full">
              <label htmlFor="registration-email">
                Email Address <span>*</span>
              </label>

              <input
                id="registration-email"
                name="email"
                type="email"
                placeholder="Enter your email address"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                maxLength={254}
                required
                disabled={isSubmitting}
              />
            </div>

            <div className="registration-field">
              <label htmlFor="registration-dob">
                Date of Birth <span>*</span>
              </label>

              <input
                id="registration-dob"
                className="registration-date-input"
                name="dateOfBirth"
                type="date"
                value={formData.dateOfBirth}
                onChange={handleDateChange}
                max={maxDate}
                required
                disabled={isSubmitting}
                aria-label="Select date of birth"
              />
            </div>

            <div className="registration-field">
              <label htmlFor="registration-age">Age</label>

              <input
                id="registration-age"
                name="age"
                type="number"
                placeholder="Age"
                value={formData.age}
                readOnly
              />
            </div>

            <div className="registration-field registration-field-full">
              <label htmlFor="registration-gender">
                Gender <span>*</span>
              </label>

              <select
                id="registration-gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                required
                disabled={isSubmitting}
              >
                <option value="">Select Gender</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div className="registration-field registration-field-full">
              <label htmlFor="registration-role">
                Registration Type <span>*</span>
              </label>

              <select
                id="registration-role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                required
                disabled={isSubmitting}
              >
                <option value="USER">User</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>

            {formData.role === "ADMIN" && (
              <>
                <div className="registration-field registration-field-full">
                  <label htmlFor="admin-bootstrap-secret">
                    Admin Bootstrap Secret
                  </label>

                  <input
                    id="admin-bootstrap-secret"
                    name="adminBootstrapSecret"
                    type="password"
                    placeholder="Enter bootstrap secret (first admin only)"
                    value={formData.adminBootstrapSecret}
                    onChange={handleChange}
                    autoComplete="off"
                    disabled={isSubmitting}
                  />
                </div>

                <div className="registration-field registration-field-full">
                  <label htmlFor="admin-invitation-token">
                    Admin Invitation Token
                  </label>

                  <input
                    id="admin-invitation-token"
                    name="invitationToken"
                    type="text"
                    placeholder="Enter admin invitation token"
                    value={formData.invitationToken}
                    onChange={handleChange}
                    autoComplete="off"
                    disabled={isSubmitting}
                  />
                </div>

                <p className="registration-hint registration-field-full">
                  Admin registration requires either the bootstrap secret
                  or a valid invitation token. Do not enter both.
                </p>
              </>
            )}
          </>
        )}
      </div>

      <button
        type="submit"
        className="registration-continue-button"
        disabled={isSubmitting || isCheckingInvitation}
      >
        {isSubmitting
          ? "Please wait..."
          : isGuest
            ? "Continue to Email Verification"
            : "Continue"}
      </button>
    </form>
  );
}

export default PersonalDetailsForm;
