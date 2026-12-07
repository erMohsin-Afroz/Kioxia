
import React, { useEffect, useState } from "react";
import {
  Eye,
  Trash2,
  Search,
  X,
  Upload,
} from "lucide-react";

import {
  getRegisteredUsers,
  getRegisteredUserDetails,
  deleteRegisteredUser,
  exportRegisteredUsersCsv,
} from "../services/registrationService";

import type {
  RegisteredAdminUser,
  RegisteredUserDetails,
} from "../services/registrationService";

import "./RegistrationsPage.css";

const PAGE_SIZE = 10;

const formatDate = (value: string | null | undefined) => {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (value: string | null | undefined) => {
  if (!value) return "—";

  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const RegistrationsPage: React.FC = () => {
  const [users, setUsers] = useState<RegisteredAdminUser[]>([]);
  const [page, setPage] = useState(1);
  const [totalRegisteredUsers, setTotalRegisteredUsers] = useState(0);
  const [filteredTotal, setFilteredTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [refreshKey, setRefreshKey] = useState(0);

  const [selectedUser, setSelectedUser] =
    useState<RegisteredUserDetails | null>(null);

  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);

  const [userToDelete, setUserToDelete] =
    useState<RegisteredAdminUser | null>(null);

  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // CSV Export states
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  // Fetch users whenever page, search or refresh changes.
  useEffect(() => {
    const controller = new AbortController();

    const timer = window.setTimeout(async () => {
      try {
        setLoading(true);
        setError(null);

        const result = await getRegisteredUsers(
          page,
          PAGE_SIZE,
          search,
          controller.signal,
        );

        setUsers(result.users);
        setTotalRegisteredUsers(result.totalRegisteredUsers);
        setFilteredTotal(result.pagination.total);
        setTotalPages(result.pagination.totalPages);
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load registered users.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [page, search, refreshKey]);

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  // Export registered users as CSV.
  const handleExportCsv = async () => {
    if (exporting) return;

    try {
      setExporting(true);
      setExportError(null);

      const blob = await exportRegisteredUsersCsv(search);

      const downloadUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = downloadUrl;
      link.download = `KIOXIA_KONNECT_Registrations_${new Date()
        .toISOString()
        .slice(0, 10)}.csv`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      // Release the temporary object URL after download starts.
      window.setTimeout(() => {
        window.URL.revokeObjectURL(downloadUrl);
      }, 1000);
    } catch (err) {
      setExportError(
        err instanceof Error
          ? err.message
          : "Unable to export registered users.",
      );
    } finally {
      setExporting(false);
    }
  };

  const handleViewUser = async (userId: string) => {
    setSelectedUser(null);
    setDetailsError(null);
    setDetailsLoading(true);

    try {
      const user = await getRegisteredUserDetails(userId);
      setSelectedUser(user);
    } catch (err) {
      setDetailsError(
        err instanceof Error
          ? err.message
          : "Unable to load user details.",
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!userToDelete || deleting) return;

    try {
      setDeleting(true);
      setDeleteError(null);

      await deleteRegisteredUser(userToDelete.id);

      setUserToDelete(null);

      if (users.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        setRefreshKey((current) => current + 1);
      }
    } catch (err) {
      setDeleteError(
        err instanceof Error
          ? err.message
          : "Unable to delete this user.",
      );
    } finally {
      setDeleting(false);
    }
  };

  const closeDetails = () => {
    setSelectedUser(null);
    setDetailsError(null);
  };

  const firstItem = filteredTotal === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const lastItem = Math.min(page * PAGE_SIZE, filteredTotal);

  return (
    <section className="registrations-page">
      <div className="registrations-heading">
        <div>
          <h2>Registrations</h2>
          <p>Manage all completed user registrations.</p>
        </div>
      </div>

      <div className="registrations-summary-grid">
        <article className="registration-summary-card">
          <span>Total Registered Users</span>
          <strong>{loading ? "..." : totalRegisteredUsers}</strong>
          <small>Completed registrations</small>
        </article>

        <article className="registration-summary-card">
          <span>Current Page</span>
          <strong>
            {loading ? "..." : `${page} / ${Math.max(totalPages, 1)}`}
          </strong>
          <small>{PAGE_SIZE} users per page</small>
        </article>
      </div>

      <div className="registrations-panel">
        <div className="registrations-panel-header">
          <div>
            <h3>Registered Users</h3>
            <p>View, search and manage user accounts.</p>
          </div>

          <span className="registrations-count">
            {filteredTotal} Users
          </span>
        </div>

        {/* Search and CSV Export Toolbar */}
        <div className="registrations-toolbar">
          <div className="registrations-search">
            <Search size={18} />

            <input
              type="search"
              value={search}
              onChange={(event) => handleSearch(event.target.value)}
              placeholder="Search name, email or mobile..."
              aria-label="Search registered users"
            />

            {search && (
              <button
                type="button"
                onClick={() => handleSearch("")}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <button
            type="button"
            className="registration-export-button"
            onClick={() => void handleExportCsv()}
            disabled={exporting}
            aria-label="Export registered users as CSV"
          >
            <Upload size={16} />

            {exporting ? "Exporting..." : "Export CSV"}
          </button>
        </div>

        {exportError && (
          <div className="registrations-error">
            {exportError}
          </div>
        )}

        {error && (
          <div className="registrations-error">
            {error}
          </div>
        )}

        <div className="registrations-table-wrapper">
          <table className="registrations-table">
            <thead>
              <tr>
                <th>USER</th>
                <th>EMAIL</th>
                <th>MOBILE</th>
                <th>REGISTERED ON</th>
                <th>STATUS</th>
                <th className="registrations-actions-heading">
                  ACTIONS
                </th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="registrations-state">
                    Loading registered users...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="registrations-state">
                    <span className="registrations-empty-icon">♙</span>
                    <strong>No registered users found</strong>

                    <p>
                      {search
                        ? "Try another name, email or mobile number."
                        : "Completed registrations will appear here."}
                    </p>
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="registration-user-cell">
                        <span className="registration-avatar">
                          {user.name.charAt(0).toUpperCase()}
                        </span>

                        <strong>{user.name}</strong>
                      </div>
                    </td>

                    <td>{user.email || "—"}</td>
                    <td>{user.mobile || "—"}</td>
                    <td>{formatDateTime(user.createdAt)}</td>

                    <td>
                      <span className="registration-status">
                        <span />
                        Completed
                      </span>
                    </td>

                    <td>
                      <div className="registration-actions">
                        <button
                          type="button"
                          className="registration-action-view"
                          onClick={() => void handleViewUser(user.id)}
                          title="View user details"
                          aria-label={`View ${user.name}`}
                        >
                          <Eye size={18} strokeWidth={1.8} />
                        </button>

                        <button
                          type="button"
                          className="registration-action-delete"
                          onClick={() => {
                            setDeleteError(null);
                            setUserToDelete(user);
                          }}
                          title="Permanently delete user"
                          aria-label={`Delete ${user.name}`}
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

        <div className="registrations-pagination">
          <span>
            Showing {firstItem}–{lastItem} of {filteredTotal} users
          </span>

          <div>
            <button
              type="button"
              disabled={loading || page <= 1}
              onClick={() => setPage((current) => current - 1)}
            >
              ‹ Previous
            </button>

            <span className="registration-current-page">
              {page}
            </span>

            <button
              type="button"
              disabled={loading || page >= totalPages}
              onClick={() => setPage((current) => current + 1)}
            >
              Next ›
            </button>
          </div>
        </div>
      </div>

      {/* User details modal */}
      {(detailsLoading || detailsError || selectedUser) && (
        <div
          className="registration-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeDetails();
            }
          }}
        >
          <div
            className="registration-modal registration-details-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="registration-details-title"
          >
            <div className="registration-modal-header">
              <div>
                <h3 id="registration-details-title">User Details</h3>
                <p>Registered account information</p>
              </div>

              <button
                type="button"
                onClick={closeDetails}
                aria-label="Close details"
              >
                ×
              </button>
            </div>

            {detailsLoading ? (
              <div className="registration-modal-state">
                Loading user details...
              </div>
            ) : detailsError ? (
              <div className="registrations-error">
                {detailsError}
              </div>
            ) : selectedUser ? (
              <div className="registration-details-content">
                <div className="registration-details-profile">
                  <span className="registration-details-avatar">
                    {selectedUser.name.charAt(0).toUpperCase()}
                  </span>

                  <div>
                    <h4>{selectedUser.name}</h4>

                    <span className="registration-status">
                      <span />
                      {selectedUser.registrationStatus}
                    </span>
                  </div>
                </div>

                <div className="registration-detail-section">
                  <h4>Personal Information</h4>

                  <div className="registration-detail-grid">
                    <div>
                      <small>Email</small>
                      <strong>{selectedUser.email || "—"}</strong>
                    </div>

                    <div>
                      <small>Mobile</small>
                      <strong>{selectedUser.mobile || "—"}</strong>
                    </div>

                    <div>
                      <small>Date of Birth</small>
                      <strong>
                        {formatDate(selectedUser.dateOfBirth)}
                      </strong>
                    </div>

                    <div>
                      <small>Age / Gender</small>
                      <strong>
                        {selectedUser.age} / {selectedUser.gender}
                      </strong>
                    </div>

                    <div>
                      <small>Email Verification</small>
                      <strong>
                        {selectedUser.emailVerifiedAt
                          ? "Verified"
                          : "Not verified"}
                      </strong>
                    </div>

                    <div>
                      <small>Registered On</small>
                      <strong>
                        {formatDateTime(selectedUser.createdAt)}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="registration-detail-section">
                  <h4>Address Information</h4>

                  {selectedUser.address ? (
                    <div className="registration-address">
                      <strong>
                        {selectedUser.address.addressLine1}
                      </strong>

                      {selectedUser.address.addressLine2 && (
                        <span>
                          {selectedUser.address.addressLine2}
                        </span>
                      )}

                      {selectedUser.address.landmark && (
                        <span>
                          Landmark: {selectedUser.address.landmark}
                        </span>
                      )}

                      <span>
                        {selectedUser.address.city},{" "}
                        {selectedUser.address.state}
                      </span>

                      <span>
                        {selectedUser.address.postalCode},{" "}
                        {selectedUser.address.country}
                      </span>
                    </div>
                  ) : (
                    <p className="registration-muted">
                      No address information available.
                    </p>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Permanent delete confirmation */}
      {userToDelete && (
        <div className="registration-modal-backdrop">
          <div
            className="registration-modal registration-delete-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="registration-delete-title"
          >
            <div className="registration-delete-icon">!</div>

            <h3 id="registration-delete-title">
              Permanently delete user?
            </h3>

            <p>
              You are about to permanently delete{" "}
              <strong>{userToDelete.name}</strong> and all associated
              records. This action cannot be undone.
            </p>

            <div className="registration-delete-warning">
              This includes the user's address, feedback, sessions,
              OTP records and trusted devices.
            </div>

            {deleteError && (
              <div className="registrations-error">
                {deleteError}
              </div>
            )}

            <div className="registration-modal-actions">
              <button
                type="button"
                className="registration-cancel-button"
                disabled={deleting}
                onClick={() => setUserToDelete(null)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="registration-confirm-delete"
                disabled={deleting}
                onClick={() => void handleDeleteUser()}
              >
                {deleting ? "Deleting..." : "Permanently Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default RegistrationsPage;
