import { useState } from "react";
import axios from "axios";
import type { FormEvent } from "react";

import {
  submitFeedback,
  type FeedbackCategory,
} from "../services/feedbackService";

import Navbar from "../../common/components/Navbar";
import Footer from "../../common/components/Footer";

import "./FeedbackPage.css";

interface FeedbackPageProps {
  user: {
    name: string;
    role?: "ADMIN" | "USER";
  };
  onDashboard: () => void;
  onLogout: () => void;
}

const categories: FeedbackCategory[] = [
  "Event",
  "Venue",
  "Food",
  "Organization",
  "Other",
];

function FeedbackPage({
  user,
  onDashboard,
  onLogout,
}: FeedbackPageProps) {
  const [rating, setRating] = useState(0);
  const [category, setCategory] = useState<FeedbackCategory | "">("");
  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setError("");

    if (rating === 0) {
      setError("Please select your rating.");
      return;
    }

    if (!category) {
      setError("Please select a feedback category.");
      return;
    }

    if (message.trim().length < 10) {
      setError("Please enter at least 10 characters.");
      return;
    }

    try {
      setLoading(true);

      await submitFeedback({
        rating,
        category,
        message: message.trim(),
      });

      setSuccess(true);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            "Unable to submit feedback. Please try again.",
        );
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="feedback-page">
      <Navbar
        user={user}
        onDashboard={onDashboard}
        onLogout={onLogout}
      />

      <section className="feedback-page-main">
        <div className="feedback-page-heading">
          <span className="feedback-page-eyebrow">
            YOUR EXPERIENCE MATTERS
          </span>

          <h1>Share Your Feedback</h1>

          <p>
            Help us make KIOXIA KONNECT even better.
            We would love to hear your experience.
          </p>
        </div>

        <div className="feedback-page-content">
          <section className="feedback-form-card">
            {!success ? (
              <form
                className="feedback-form"
                onSubmit={handleSubmit}
              >
                <div className="feedback-field">
                  <label className="feedback-label">
                    How would you rate your experience?
                  </label>

                  <div
                    className="feedback-stars"
                    role="radiogroup"
                    aria-label="Rating"
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        className={`feedback-star ${
                          rating >= star ? "selected" : ""
                        }`}
                        onClick={() => setRating(star)}
                        role="radio"
                        aria-checked={rating === star}
                        aria-label={`${star} out of 5 stars`}
                      >
                        ★
                      </button>
                    ))}
                  </div>

                  <span className="feedback-rating-hint">
                    {rating === 0
                      ? "Select your rating"
                      : [
                          "",
                          "Poor",
                          "Fair",
                          "Good",
                          "Very Good",
                          "Excellent",
                        ][rating]}
                  </span>
                </div>

                <div className="feedback-field">
                  <label
                    className="feedback-label"
                    htmlFor="feedback-category"
                  >
                    Feedback Category
                  </label>

                  <select
                    id="feedback-category"
                    className="feedback-input"
                    value={category}
                    onChange={(event) =>
                      setCategory(
                        event.target.value as FeedbackCategory | "",
                      )
                    }
                    required
                  >
                    <option value="" disabled>
                      Select a category
                    </option>

                    {categories.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="feedback-field">
                  <label
                    className="feedback-label"
                    htmlFor="feedback-message"
                  >
                    Your Feedback
                  </label>

                  <textarea
                    id="feedback-message"
                    className="feedback-input feedback-textarea"
                    placeholder="Tell us about your experience..."
                    value={message}
                    onChange={(event) =>
                      setMessage(event.target.value)
                    }
                    rows={5}
                    maxLength={1000}
                    required
                  />

                  <span className="feedback-character-count">
                    {message.length}/1000
                  </span>
                </div>

                {error && (
                  <div className="feedback-error" role="alert">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="feedback-submit-button"
                  disabled={loading}
                >
                  {loading ? "Submitting..." : "Submit Feedback"}
                </button>
              </form>
            ) : (
              <div className="feedback-success">
                <div className="feedback-success-icon">✓</div>

                <span className="feedback-page-eyebrow">
                  FEEDBACK RECEIVED
                </span>

                <h2>Thank You!</h2>

                <p>
                  Your feedback has been submitted successfully.
                  We appreciate you taking the time to share your experience.
                </p>
              </div>
            )}
          </section>

          <aside className="feedback-information-card">
            <span className="feedback-info-eyebrow">
              KIOXIA KONNECT
            </span>

            <h2>
              Some partnerships are transactional.
              Others are transformational.
            </h2>

            <p>
              Thank you for being part of KIOXIA KONNECT.
              Your thoughts and suggestions help us create
              more meaningful experiences.
            </p>

            <div className="feedback-info-divider" />

            <div className="feedback-info-item">
              <span>EVENT DATE</span>
              <strong>Wednesday, 9 September 2026</strong>
            </div>

            <div className="feedback-info-item">
              <span>VENUE</span>
              <strong>Lutyens Lounge, Eros Hotel</strong>
              <p>Nehru Place, New Delhi</p>
            </div>

            <div className="feedback-info-item">
              <span>CONTACT</span>
              <strong>KIOXIA India</strong>
            </div>
          </aside>
        </div>
      </section>

      <Footer user={user} />
    </main>
  );
}

export default FeedbackPage;