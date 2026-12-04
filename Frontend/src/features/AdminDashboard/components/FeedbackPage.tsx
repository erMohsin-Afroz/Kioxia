
import { useEffect, useState } from "react";
import {
  Search,
  X,
  Star,
  MessageSquare,
  Filter,
  Eye,
  Trash2,
} from "lucide-react";

import {
  getAdminFeedback,
  deleteAdminFeedback,
  type AdminFeedback,
} from "../services/feedbackService";

import "./FeedbackPage.css";

const PAGE_SIZE = 10;

const categories = ["Event", "Venue", "Food", "Organization", "Other"];

const formatDateTime = (value: string) =>
  new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

function FeedbackPage() {
  const [feedbacks, setFeedbacks] = useState<AdminFeedback[]>([]);
  const [page, setPage] = useState(1);
  const [totalFeedback, setTotalFeedback] = useState(0);
  const [filteredTotal, setFilteredTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [averageRating, setAverageRating] = useState<number | null>(null);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [rating, setRating] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const [selectedFeedback, setSelectedFeedback] =
    useState<AdminFeedback | null>(null);

  const [feedbackToDelete, setFeedbackToDelete] =
    useState<AdminFeedback | null>(null);

  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const timer = window.setTimeout(async () => {
      try {
        setLoading(true);
        setError(null);

        const result = await getAdminFeedback(
          page,
          PAGE_SIZE,
          search,
          category,
          rating,
          controller.signal,
        );

        setFeedbacks(result.feedbacks);
        setTotalFeedback(result.totalFeedback);
        setFilteredTotal(result.pagination.total);
        setTotalPages(result.pagination.totalPages);
        setAverageRating(result.averageRating);
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load feedback records.",
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [page, search, category, rating, refreshKey]);

  const resetPageAndSet = (
    setter: (value: string) => void,
    value: string,
  ) => {
    setter(value);
    setPage(1);
  };

  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setRating("");
    setPage(1);
  };

  const handleDeleteFeedback = async () => {
    if (!feedbackToDelete || deleting) return;

    try {
      setDeleting(true);
      setDeleteError(null);

      await deleteAdminFeedback(feedbackToDelete.id);

      setFeedbackToDelete(null);

      if (feedbacks.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        setRefreshKey((current) => current + 1);
      }
    } catch (err) {
      setDeleteError(
        err instanceof Error
          ? err.message
          : "Unable to delete feedback.",
      );
    } finally {
      setDeleting(false);
    }
  };

  const firstItem =
    filteredTotal === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;

  const lastItem = Math.min(page * PAGE_SIZE, filteredTotal);

  return (
    <section className="admin-feedback-page">
      <div className="admin-feedback-heading">
        <div>
          <h2>Feedback</h2>
          <p>Review feedback submitted by registered users.</p>
        </div>

        <button
          type="button"
          className="admin-feedback-refresh"
          onClick={() => setRefreshKey((value) => value + 1)}
          disabled={loading}
        >
          Refresh
        </button>
      </div>

      <div className="admin-feedback-summary">
        <article className="admin-feedback-stat">
          <span className="admin-feedback-stat-icon">
            <MessageSquare size={18} />
          </span>
          <div>
            <small>Total Feedback</small>
            <strong>{loading ? "..." : totalFeedback}</strong>
          </div>
        </article>

        <article className="admin-feedback-stat">
          <span className="admin-feedback-stat-icon rating">
            <Star size={18} />
          </span>
          <div>
            <small>Average Rating</small>
            <strong>
              {loading
                ? "..."
                : averageRating !== null
                  ? `${averageRating.toFixed(1)} / 5`
                  : "—"}
            </strong>
          </div>
        </article>
      </div>

      <div className="admin-feedback-panel">
        <div className="admin-feedback-panel-header">
          <div>
            <h3>Submitted Feedback</h3>
            <p>Search and manage feedback entries.</p>
          </div>

          <span className="admin-feedback-count">
            {filteredTotal} Records
          </span>
        </div>

        <div className="admin-feedback-toolbar">
          <label className="admin-feedback-search">
            <Search size={17} />
            <input
              type="search"
              value={search}
              onChange={(event) =>
                resetPageAndSet(setSearch, event.target.value)
              }
              placeholder="Search user, email or feedback..."
              aria-label="Search feedback"
            />

            {search && (
              <button
                type="button"
                onClick={() => resetPageAndSet(setSearch, "")}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </label>

          <label className="admin-feedback-filter">
            <Filter size={16} />
            <select
              value={category}
              onChange={(event) =>
                resetPageAndSet(setCategory, event.target.value)
              }
              aria-label="Filter by category"
            >
              <option value="">All categories</option>
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label className="admin-feedback-filter">
            <Star size={16} />
            <select
              value={rating}
              onChange={(event) =>
                resetPageAndSet(setRating, event.target.value)
              }
              aria-label="Filter by rating"
            >
              <option value="">All ratings</option>
              {[5, 4, 3, 2, 1].map((value) => (
                <option key={value} value={value}>
                  {value} {value === 1 ? "Star" : "Stars"}
                </option>
              ))}
            </select>
          </label>

          {(search || category || rating) && (
            <button
              type="button"
              className="admin-feedback-clear"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          )}
        </div>

        {error && (
          <div className="admin-feedback-error" role="alert">
            {error}
            <button
              type="button"
              onClick={() => setRefreshKey((value) => value + 1)}
            >
              Try again
            </button>
          </div>
        )}

        <div className="admin-feedback-table-wrapper">
          <table className="admin-feedback-table">
            <thead>
              <tr>
                <th>USER</th>
                <th>EMAIL</th>
                <th>CATEGORY</th>
                <th>RATING</th>
                <th>SUBMITTED ON</th>
                <th className="feedback-actions-heading">ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="admin-feedback-table-state">
                    Loading feedback...
                  </td>
                </tr>
              ) : feedbacks.length === 0 ? (
                <tr>
                  <td colSpan={6} className="admin-feedback-table-state">
                    <MessageSquare size={30} />
                    <strong>No feedback found</strong>
                    <p>
                      {search || category || rating
                        ? "Try changing or clearing your filters."
                        : "Submitted user feedback will appear here."}
                    </p>
                  </td>
                </tr>
              ) : (
                feedbacks.map((feedback) => (
                  <tr key={feedback.id}>
                    <td>
                      <div className="feedback-user-cell">
                        <span className="feedback-avatar">
                          {feedback.user.name.charAt(0).toUpperCase()}
                        </span>
                        <strong>{feedback.user.name}</strong>
                      </div>
                    </td>

                    <td>{feedback.user.email || "—"}</td>

                    <td>
                      <span className="admin-feedback-category">
                        {feedback.category}
                      </span>
                    </td>

                    <td>
                      <span className="feedback-table-rating">
                        <span>{"★".repeat(feedback.rating)}</span>
                        <small>{feedback.rating}/5</small>
                      </span>
                    </td>

                    <td>{formatDateTime(feedback.createdAt)}</td>

                    <td>
                      <div className="feedback-table-actions">
                        <button
                          type="button"
                          className="feedback-action-view"
                          onClick={() => setSelectedFeedback(feedback)}
                          title="View feedback details"
                          aria-label={`View feedback by ${feedback.user.name}`}
                        >
                          <Eye size={18} strokeWidth={1.8} />
                        </button>

                        <button
                          type="button"
                          className="feedback-action-delete"
                          onClick={() => {
                            setDeleteError(null);
                            setFeedbackToDelete(feedback);
                          }}
                          title="Delete feedback"
                          aria-label={`Delete feedback by ${feedback.user.name}`}
                        >
                          <Trash2 size={18} strokeWidth={1.8} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="admin-feedback-pagination">
          <span>
            Showing {firstItem}–{lastItem} of {filteredTotal} feedback
          </span>

          <div>
            <button
              type="button"
              disabled={loading || page <= 1}
              onClick={() => setPage((value) => value - 1)}
            >
              ‹ Previous
            </button>

            <span>{page}</span>

            <button
              type="button"
              disabled={loading || page >= totalPages}
              onClick={() => setPage((value) => value + 1)}
            >
              Next ›
            </button>
          </div>
        </div>
      </div>

      {/* Feedback details modal */}
      {selectedFeedback && (
        <div
          className="feedback-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedFeedback(null);
            }
          }}
        >
          <div
            className="feedback-details-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="feedback-details-title"
          >
            <div className="feedback-modal-header">
              <div>
                <h3 id="feedback-details-title">Feedback Details</h3>
                <p>Submitted feedback information</p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedFeedback(null)}
                aria-label="Close details"
              >
                <X size={19} />
              </button>
            </div>

            <div className="feedback-details-content">
              <div className="feedback-details-profile">
                <span className="feedback-details-avatar">
                  {selectedFeedback.user.name.charAt(0).toUpperCase()}
                </span>
                <div>
                  <h4>{selectedFeedback.user.name}</h4>
                  <span>{selectedFeedback.user.email}</span>
                </div>
              </div>

              <div className="feedback-detail-section">
                <h4>Feedback Information</h4>

                <div className="feedback-detail-grid">
                  <div>
                    <small>Category</small>
                    <strong>{selectedFeedback.category}</strong>
                  </div>

                  <div>
                    <small>Rating</small>
                    <strong className="feedback-modal-rating">
                      {"★".repeat(selectedFeedback.rating)}
                      {"☆".repeat(5 - selectedFeedback.rating)}
                      {" "}
                      {selectedFeedback.rating}/5
                    </strong>
                  </div>

                  <div>
                    <small>Submitted On</small>
                    <strong>
                      {formatDateTime(selectedFeedback.createdAt)}
                    </strong>
                  </div>

                  <div>
                    <small>User Email</small>
                    <strong>{selectedFeedback.user.email}</strong>
                  </div>
                </div>
              </div>

              <div className="feedback-detail-section">
                <h4>Message</h4>
                <div className="feedback-full-message">
                  {selectedFeedback.message}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {feedbackToDelete && (
        <div
          className="feedback-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !deleting) {
              setFeedbackToDelete(null);
            }
          }}
        >
          <div
            className="feedback-delete-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="feedback-delete-title"
          >
            <div className="feedback-delete-icon">
              <Trash2 size={22} />
            </div>

            <h3 id="feedback-delete-title">Delete feedback?</h3>

            <p>
              Are you sure you want to permanently delete the feedback
              submitted by{" "}
              <strong>{feedbackToDelete.user.name}</strong>?
              This action cannot be undone.
            </p>

            {deleteError && (
              <div className="admin-feedback-error" role="alert">
                {deleteError}
              </div>
            )}

            <div className="feedback-delete-actions">
              <button
                type="button"
                className="feedback-cancel-button"
                disabled={deleting}
                onClick={() => setFeedbackToDelete(null)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="feedback-confirm-delete"
                disabled={deleting}
                onClick={() => void handleDeleteFeedback()}
              >
                {deleting ? "Deleting..." : "Delete Feedback"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default FeedbackPage;
