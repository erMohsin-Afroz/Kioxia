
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

interface PersonalDetailsFormProps {
  initialData: PersonalDetails;
  onContinue: (data: PersonalDetails) => void | Promise<void>;
  isSubmitting?: boolean;
}

function PersonalDetailsForm({
  initialData,
  onContinue,
  isSubmitting = false,
}: PersonalDetailsFormProps) {
  const [formData, setFormData] =
    useState<PersonalDetails>(initialData);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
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

  const handleDatePickerClick = (
    event: React.MouseEvent<HTMLInputElement>,
  ) => {
    const input = event.currentTarget;

    if (typeof input.showPicker === "function") {
      try {
        input.showPicker();
      } catch {
        // Browser will use its default date picker behavior.
      }
    }
  };

  const handleSubmit = (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (isSubmitting) return;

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
            disabled={isSubmitting}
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
            placeholder="+91 98765 43210"
            value={formData.mobile}
            onChange={handleChange}
            autoComplete="tel"
            minLength={8}
            maxLength={20}
            required
            disabled={isSubmitting}
          />
        </div>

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

        {/* Date of Birth */}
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
            onClick={handleDatePickerClick}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                handleDatePickerClick({
                  currentTarget: event.currentTarget,
                } as React.MouseEvent<HTMLInputElement>);
              }
            }}
            max={maxDate}
            required
            disabled={isSubmitting}
            aria-label="Select date of birth"
          />
        </div>

        {/* Automatically Calculated Age */}
        <div className="registration-field">
          <label htmlFor="registration-age">
            Age
          </label>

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

      </div>

      <button
        type="submit"
        className="registration-continue-button"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Please wait..." : "Continue"}
      </button>
    </form>
  );
}

export default PersonalDetailsForm;
