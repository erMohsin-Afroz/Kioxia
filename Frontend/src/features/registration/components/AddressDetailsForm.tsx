
import { useEffect, useState } from "react";

export interface AddressDetails {
  addressLine1: string;
  addressLine2: string;
  landmark: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

interface AddressDetailsFormProps {
  initialData: AddressDetails;
  onBack: () => void;
  onSubmit: (data: AddressDetails) => void | Promise<void>;
  isSubmitting?: boolean;
}

function AddressDetailsForm({
  initialData,
  onBack,
  onSubmit,
  isSubmitting = false,
}: AddressDetailsFormProps) {
  const [formData, setFormData] =
    useState<AddressDetails>(initialData);

  // Sync updated guest address details received after OTP verification.
  useEffect(() => {
    setFormData({
      addressLine1: initialData.addressLine1 ?? "",
      addressLine2: initialData.addressLine2 ?? "",
      landmark: initialData.landmark ?? "",
      city: initialData.city ?? "",
      state: initialData.state ?? "",
      postalCode: initialData.postalCode ?? "",
      country: initialData.country ?? "India",
    });
  }, [initialData]);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (isSubmitting) return;

    onSubmit(formData);
  };

  return (
    <form
      className="registration-form"
      onSubmit={handleSubmit}
    >
      <div className="registration-fields-grid">
        <div className="registration-field registration-field-full">
          <label htmlFor="address-line-1">
            Address Line 1 <span>*</span>
          </label>

          <input
            id="address-line-1"
            name="addressLine1"
            type="text"
            placeholder="House No., Building, Street"
            value={formData.addressLine1}
            onChange={handleChange}
            autoComplete="address-line1"
            required
            minLength={2}
            maxLength={200}
            disabled={isSubmitting}
          />
        </div>

        <div className="registration-field registration-field-full">
          <label htmlFor="address-line-2">
            Address Line 2
          </label>

          <input
            id="address-line-2"
            name="addressLine2"
            type="text"
            placeholder="Area, Colony, Locality (Optional)"
            value={formData.addressLine2}
            onChange={handleChange}
            autoComplete="address-line2"
            maxLength={200}
            disabled={isSubmitting}
          />
        </div>

        <div className="registration-field registration-field-full">
          <label htmlFor="landmark">
            Landmark
          </label>

          <input
            id="landmark"
            name="landmark"
            type="text"
            placeholder="Nearby landmark (Optional)"
            value={formData.landmark}
            onChange={handleChange}
            maxLength={150}
            disabled={isSubmitting}
          />
        </div>

        <div className="registration-field">
          <label htmlFor="city">
            City <span>*</span>
          </label>

          <input
            id="city"
            name="city"
            type="text"
            placeholder="Enter city"
            value={formData.city}
            onChange={handleChange}
            autoComplete="address-level2"
            required
            minLength={2}
            maxLength={100}
            disabled={isSubmitting}
          />
        </div>

        <div className="registration-field">
          <label htmlFor="state">
            State <span>*</span>
          </label>

          <input
            id="state"
            name="state"
            type="text"
            placeholder="Enter state"
            value={formData.state}
            onChange={handleChange}
            autoComplete="address-level1"
            required
            minLength={2}
            maxLength={100}
            disabled={isSubmitting}
          />
        </div>

        <div className="registration-field">
          <label htmlFor="postal-code">
            Postal Code <span>*</span>
          </label>

          <input
            id="postal-code"
            name="postalCode"
            type="text"
            inputMode="numeric"
            placeholder="Enter postal code"
            value={formData.postalCode}
            onChange={handleChange}
            autoComplete="postal-code"
            required
            maxLength={15}
            disabled={isSubmitting}
          />
        </div>

        <div className="registration-field">
          <label htmlFor="country">
            Country <span>*</span>
          </label>

          <input
            id="country"
            name="country"
            type="text"
            placeholder="Enter country"
            value={formData.country}
            onChange={handleChange}
            autoComplete="country-name"
            required
            minLength={2}
            maxLength={100}
            disabled={isSubmitting}
          />
        </div>
      </div>

      <div className="registration-actions">
        <button
          type="button"
          className="registration-back-button"
          onClick={onBack}
          disabled={isSubmitting}
        >
          Back
        </button>

        <button
          type="submit"
          className="registration-continue-button"
          disabled={isSubmitting}
        >
          {isSubmitting
            ? "Submitting..."
            : "Complete Registration"}
        </button>
      </div>
    </form>
  );
}

export default AddressDetailsForm;
