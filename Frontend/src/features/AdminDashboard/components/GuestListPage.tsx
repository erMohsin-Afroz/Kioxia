
import React, { useEffect, useRef, useState } from "react";
import {
  Plus,
  Search,
  Download,
  Upload,
  Pencil,
  Trash2,
  X,
  Users,
  UserCheck,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  Eye,
} from "lucide-react";

import {
  createGuest,
  deleteGuest,
  exportGuestsCsv,
  getGuests,
  importGuestsCsv,
  updateGuest,
} from "../services/guestService";

import type {
  Guest,
  GuestInput,
} from "../services/guestService";

import "./GuestListPage.css";

const PAGE_SIZE = 10;

const EMPTY_FORM: GuestInput = {
  name: "",
  mobile: "",
  email: "",
  age: 0,
  dateOfBirth: "",
  gender: "",
  addressLine1: "",
  addressLine2: "",
  landmark: "",
  city: "",
  state: "",
  postalCode: "",
  country: "",
};

const formatDate = (value?: string | null) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getErrorMessage = (error: unknown) =>
  error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";

const calculateAge = (dateValue: string): number => {
  if (!dateValue) return 0;

  const birthDate = new Date(`${dateValue}T00:00:00`);

  if (Number.isNaN(birthDate.getTime())) return 0;

  const today = new Date();

  let age = today.getFullYear() - birthDate.getFullYear();

  const birthdayNotReached =
    today.getMonth() < birthDate.getMonth() ||
    (today.getMonth() === birthDate.getMonth() &&
      today.getDate() < birthDate.getDate());

  if (birthdayNotReached) age--;

  return age >= 0 ? age : 0;
};

const GuestListPage: React.FC = () => {
  const [guests, setGuests] = useState<Guest[]>([]);

  const [totalGuests, setTotalGuests] = useState(0);
  const [registeredGuests, setRegisteredGuests] = useState(0);
  const [filteredTotal, setFilteredTotal] = useState(0);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  const [showForm, setShowForm] = useState(false);
  const [editingGuest, setEditingGuest] =
    useState<Guest | null>(null);

  const [viewingGuest, setViewingGuest] =
    useState<Guest | null>(null);

  const [formData, setFormData] =
    useState<GuestInput>(EMPTY_FORM);

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [guestToDelete, setGuestToDelete] =
    useState<Guest | null>(null);

  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);

  const [importMessage, setImportMessage] = useState("");
  const [importError, setImportError] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Always keep pagination values numeric and valid.
  const safeFilteredTotal = Number.isFinite(filteredTotal)
    ? Math.max(0, filteredTotal)
    : guests.length;

  const totalPages = Math.max(
    1,
    Math.ceil(safeFilteredTotal / PAGE_SIZE),
  );

  useEffect(() => {
    let active = true;

    const loadGuests = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getGuests(
          page,
          PAGE_SIZE,
          search,
          status,
        );

        if (!active) return;

        const guestRecords = Array.isArray(result.guests)
          ? result.guests
          : [];

        const receivedTotal = Number(result.filteredTotal);

        const validFilteredTotal =
          Number.isFinite(receivedTotal) &&
          receivedTotal >= 0
            ? receivedTotal
            : guestRecords.length;

        setGuests(guestRecords);

        setTotalGuests(
          Number.isFinite(Number(result.totalGuests))
            ? Number(result.totalGuests)
            : 0,
        );

        setRegisteredGuests(
          Number.isFinite(Number(result.registeredGuests))
            ? Number(result.registeredGuests)
            : 0,
        );

        setFilteredTotal(validFilteredTotal);

        // If current page becomes invalid after deletion/filtering,
        // move to the last available page.
        const availablePages = Math.max(
          1,
          Math.ceil(validFilteredTotal / PAGE_SIZE),
        );

        if (page > availablePages) {
          setPage(availablePages);
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err));
          setGuests([]);
          setFilteredTotal(0);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    const timer = window.setTimeout(() => {
      void loadGuests();
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [page, search, status, refreshKey]);

  const refreshGuests = () => {
    setRefreshKey((current) => current + 1);
  };

  const openAddForm = () => {
    setEditingGuest(null);
    setFormData(EMPTY_FORM);
    setFormError("");
    setShowForm(true);
  };

  const openEditForm = (guest: Guest) => {
    setEditingGuest(guest);

    setFormData({
      name: guest.name,
      mobile: guest.mobile,
      email: guest.email,
      age: guest.age,
      dateOfBirth: guest.dateOfBirth
        ? guest.dateOfBirth.slice(0, 10)
        : "",
      gender: guest.gender,
      addressLine1: guest.addressLine1,
      addressLine2: guest.addressLine2 || "",
      landmark: guest.landmark || "",
      city: guest.city,
      state: guest.state,
      postalCode: guest.postalCode,
      country: guest.country,
    });

    setFormError("");
    setShowForm(true);
  };

  const openViewDetails = (guest: Guest) => {
    setViewingGuest(guest);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingGuest(null);
    setFormData(EMPTY_FORM);
    setFormError("");
  };

  const handleFieldChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "dateOfBirth"
        ? { age: calculateAge(value) }
        : {}),
    }));
  };

  const handleSaveGuest = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (saving) return;

    setFormError("");

    if (!formData.dateOfBirth) {
      setFormError("Please select date of birth.");
      return;
    }

    const age = calculateAge(formData.dateOfBirth);

    if (age <= 0) {
      setFormError("Please enter a valid date of birth.");
      return;
    }

    const payload: GuestInput = {
      ...formData,
      name: formData.name.trim(),
      mobile: formData.mobile.trim(),
      email: formData.email.trim().toLowerCase(),
      age,
      dateOfBirth: new Date(
        `${formData.dateOfBirth}T00:00:00.000Z`,
      ).toISOString(),
      addressLine1: formData.addressLine1.trim(),
      addressLine2: formData.addressLine2.trim(),
      landmark: formData.landmark.trim(),
      city: formData.city.trim(),
      state: formData.state.trim(),
      postalCode: formData.postalCode.trim(),
      country: formData.country.trim(),
    };

    try {
      setSaving(true);

      if (editingGuest) {
        await updateGuest(editingGuest.id, payload);
      } else {
        await createGuest(payload);
      }

      setShowForm(false);
      setEditingGuest(null);
      setFormData(EMPTY_FORM);

      refreshGuests();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteGuest = async () => {
    if (!guestToDelete || deleting) return;

    try {
      setDeleting(true);
      setDeleteError("");

      await deleteGuest(guestToDelete.id);

      setGuestToDelete(null);

      if (guests.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        refreshGuests();
      }
    } catch (err) {
      setDeleteError(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const handleExport = async () => {
    if (exporting) return;

    try {
      setExporting(true);
      setImportError("");
      setImportMessage("");

      const blob = await exportGuestsCsv(search);

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `KIOXIA_KONNECT_Guests_${new Date()
        .toISOString()
        .slice(0, 10)}.csv`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 1000);
    } catch (err) {
      setImportError(getErrorMessage(err));
    } finally {
      setExporting(false);
    }
  };

  const handleImportFile = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setImportMessage("");
    setImportError("");

    if (!file.name.toLowerCase().endsWith(".csv")) {
      setImportError("Please select a CSV file.");
      event.target.value = "";
      return;
    }

    try {
      setImporting(true);

      const csv = await file.text();
      const result = await importGuestsCsv(csv);

      const imported = result.importedCount ?? 0;
      const failed = result.failedRows?.length ?? 0;

      setImportMessage(
        `${imported} guest(s) imported successfully.${
          failed ? ` ${failed} row(s) could not be imported.` : ""
        }`,
      );

      if (failed) {
        setImportError(
          result.failedRows
            ?.map((row) => `Row ${row.row}: ${row.reason}`)
            .join("\n") || "",
        );
      }

      setPage(1);
      refreshGuests();
    } catch (err) {
      setImportError(getErrorMessage(err));
    } finally {
      setImporting(false);
      event.target.value = "";
    }
  };

  const firstItem =
    safeFilteredTotal === 0
      ? 0
      : (page - 1) * PAGE_SIZE + 1;

  const lastItem = Math.min(
    page * PAGE_SIZE,
    safeFilteredTotal,
  );

  return (
    <section className="guest-page">
      <div className="guest-page-heading">
        <div>
          <h2>Guest List</h2>
          <p>Manage invited guests and their registration status.</p>
        </div>

        <button
          type="button"
          className="guest-primary-button"
          onClick={openAddForm}
        >
          <Plus size={17} />
          Add Guest
        </button>
      </div>

      {/* Exactly two statistics cards */}
      <div className="guest-stats-grid">
        <article className="guest-stat-card">
          <div className="guest-stat-icon guest-stat-icon-total">
            <Users size={21} />
          </div>

          <div>
            <span>Total Guests</span>
            <strong>{loading ? "..." : totalGuests}</strong>
          </div>
        </article>

        <article className="guest-stat-card">
          <div className="guest-stat-icon guest-stat-icon-registered">
            <UserCheck size={21} />
          </div>

          <div>
            <span>Registered Guests</span>
            <strong>
              {loading ? "..." : registeredGuests}
            </strong>
          </div>
        </article>
      </div>

      <div className="guest-panel">
        <div className="guest-panel-heading">
          <div>
            <h3>All Guests</h3>
            <p>Search, import, export and manage guest records.</p>
          </div>

          <span className="guest-record-count">
            {safeFilteredTotal} Guests
          </span>
        </div>

        <div className="guest-toolbar">
          <div className="guest-search">
            <Search size={17} />

            <input
              type="search"
              value={search}
              placeholder="Search name, email or mobile..."
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />

            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setPage(1);
                }}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <select
            className="guest-status-filter"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            aria-label="Filter by guest status"
          >
            <option value="">All Status</option>
            <option value="INVITED">Invited</option>
            <option value="REGISTERED">Registered</option>
          </select>

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            className="guest-hidden-file-input"
            onChange={(event) => void handleImportFile(event)}
          />

          <button
            type="button"
            className="guest-secondary-button"
            onClick={() => fileInputRef.current?.click()}
            disabled={importing}
          >
            <Download size={16} />
            {importing ? "Importing..." : "Import CSV"}
          </button>

          <button
            type="button"
            className="guest-secondary-button"
            onClick={() => void handleExport()}
            disabled={exporting}
          >
            <Upload size={16} />
            {exporting ? "Exporting..." : "Export CSV"}
          </button>
        </div>

        {importMessage && (
          <div className="guest-success-message" role="status">
            {importMessage}
          </div>
        )}

        {importError && (
          <div className="guest-error-message" role="alert">
            {importError}
          </div>
        )}

        {error && (
          <div className="guest-error-message" role="alert">
            {error}
          </div>
        )}

        <div className="guest-table-wrapper">
          <table className="guest-table">
            <thead>
              <tr>
                <th>GUEST</th>
                <th>EMAIL</th>
                <th>MOBILE</th>
                <th>ADDED ON</th>
                <th>STATUS</th>
                <th className="guest-actions-heading">ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="guest-table-state">
                    Loading guests...
                  </td>
                </tr>
              ) : guests.length === 0 ? (
                <tr>
                  <td colSpan={6} className="guest-table-state">
                    <FileSpreadsheet size={28} />
                    <strong>No guests found</strong>
                    <p>
                      {search || status
                        ? "Try changing your search or status filter."
                        : "Add a guest to get started."}
                    </p>
                  </td>
                </tr>
              ) : (
                guests.map((guest) => (
                  <tr key={guest.id}>
                    <td>
                      <div className="guest-user-cell">
                        <span className="guest-avatar">
                          {guest.name?.charAt(0).toUpperCase() || "G"}
                        </span>

                        <strong>{guest.name}</strong>
                      </div>
                    </td>

                    <td>{guest.email}</td>
                    <td>{guest.mobile}</td>
                    <td>{formatDate(guest.createdAt)}</td>

                    <td>
                      <span
                        className={`guest-status-badge ${
                          guest.status === "REGISTERED"
                            ? "is-registered"
                            : "is-invited"
                        }`}
                      >
                        {guest.status === "REGISTERED"
                          ? "Registered"
                          : "Invited"}
                      </span>
                    </td>

                    <td>
                      <div className="guest-row-actions">
                        {/* View Guest */}
                        <button
                          type="button"
                          className="guest-view-button"
                          onClick={() => openViewDetails(guest)}
                          title="View guest"
                          aria-label={`View ${guest.name}`}
                        >
                          <Eye size={17} />
                        </button>

                        {/* Edit Guest */}
                        <button
                          type="button"
                          className="guest-edit-button"
                          onClick={() => openEditForm(guest)}
                          title="Edit guest"
                          aria-label={`Edit ${guest.name}`}
                        >
                          <Pencil size={16} />
                        </button>

                        {/* Delete Guest */}
                        <button
                          type="button"
                          className="guest-delete-button"
                          onClick={() => {
                            setDeleteError("");
                            setGuestToDelete(guest);
                          }}
                          title="Delete guest"
                          aria-label={`Delete ${guest.name}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="guest-pagination">
          <span>
            Showing {firstItem}–{lastItem} of{" "}
            {safeFilteredTotal} guests
          </span>

          <div>
            <button
              type="button"
              disabled={loading || page <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              aria-label="Previous page"
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <span>
              {page} / {totalPages}
            </span>

            <button
              type="button"
              disabled={loading || page >= totalPages}
              onClick={() =>
                setPage((current) =>
                  Math.min(totalPages, current + 1),
                )
              }
              aria-label="Next page"
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* View Guest Details Modal */}
      {viewingGuest && (
        <div
          className="guest-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setViewingGuest(null);
            }
          }}
        >
          <section
            className="guest-modal guest-view-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="guest-view-title"
          >
            <div className="guest-modal-header">
              <div>
                <h3 id="guest-view-title">Guest Details</h3>
                <p>
                  Complete guest personal and address information.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setViewingGuest(null)}
                aria-label="Close guest details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="guest-view-section">
              <h4>Personal Details</h4>

              <div className="guest-view-grid">
                <div>
                  <span>Full Name</span>
                  <strong>{viewingGuest.name || "—"}</strong>
                </div>

                <div>
                  <span>Mobile Number</span>
                  <strong>{viewingGuest.mobile || "—"}</strong>
                </div>

                <div>
                  <span>Email Address</span>
                  <strong>{viewingGuest.email || "—"}</strong>
                </div>

                <div>
                  <span>Date of Birth</span>
                  <strong>
                    {formatDate(viewingGuest.dateOfBirth)}
                  </strong>
                </div>

                <div>
                  <span>Age</span>
                  <strong>{viewingGuest.age ?? "—"}</strong>
                </div>

                <div>
                  <span>Gender</span>
                  <strong>{viewingGuest.gender || "—"}</strong>
                </div>

                <div>
                  <span>Guest Status</span>
                  <strong>
                    {viewingGuest.status === "REGISTERED"
                      ? "Registered"
                      : "Invited"}
                  </strong>
                </div>

                <div>
                  <span>Added On</span>
                  <strong>
                    {formatDate(viewingGuest.createdAt)}
                  </strong>
                </div>

                <div>
                  <span>Registered On</span>
                  <strong>
                    {formatDate(
                      viewingGuest.registeredAt ?? null,
                    )}
                  </strong>
                </div>
              </div>
            </div>

            <div className="guest-view-section">
              <h4>Address Details</h4>

              <div className="guest-view-grid">
                <div className="guest-view-full">
                  <span>Address Line 1</span>
                  <strong>
                    {viewingGuest.addressLine1 || "—"}
                  </strong>
                </div>

                <div className="guest-view-full">
                  <span>Address Line 2</span>
                  <strong>
                    {viewingGuest.addressLine2 || "—"}
                  </strong>
                </div>

                <div className="guest-view-full">
                  <span>Landmark</span>
                  <strong>
                    {viewingGuest.landmark || "—"}
                  </strong>
                </div>

                <div>
                  <span>City</span>
                  <strong>{viewingGuest.city || "—"}</strong>
                </div>

                <div>
                  <span>State</span>
                  <strong>{viewingGuest.state || "—"}</strong>
                </div>

                <div>
                  <span>Postal Code</span>
                  <strong>
                    {viewingGuest.postalCode || "—"}
                  </strong>
                </div>

                <div>
                  <span>Country</span>
                  <strong>{viewingGuest.country || "—"}</strong>
                </div>
              </div>
            </div>

            <div className="guest-modal-actions">
              <button
                type="button"
                className="guest-cancel-button"
                onClick={() => setViewingGuest(null)}
              >
                Close
              </button>
            </div>
          </section>
        </div>
      )}

      {/* Add / Edit Guest Modal */}
      {showForm && (
        <div
          className="guest-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <section
            className="guest-modal guest-form-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="guest-form-title"
          >
            <div className="guest-modal-header">
              <div>
                <h3 id="guest-form-title">
                  {editingGuest ? "Edit Guest" : "Add New Guest"}
                </h3>
                <p>
                  Enter the guest's personal and address details.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            {formError && (
              <div className="guest-error-message">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveGuest}>
              <div className="guest-form-section">
                <h4>Personal Details</h4>

                <div className="guest-form-grid">
                  <label>
                    Full Name *
                    <input
                      name="name"
                      value={formData.name}
                      onChange={handleFieldChange}
                      placeholder="Enter full name"
                      minLength={2}
                      maxLength={100}
                      required
                    />
                  </label>

                  <label>
                    Mobile Number *
                    <input
                      name="mobile"
                      value={formData.mobile}
                      onChange={handleFieldChange}
                      placeholder="Enter mobile number"
                      type="tel"
                      minLength={10}
                      maxLength={15}
                      required
                    />
                  </label>

                  <label className="guest-form-full">
                    Email Address *
                    <input
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleFieldChange}
                      placeholder="Enter email address"
                      maxLength={254}
                      required
                    />
                  </label>

                  <label>
                    Date of Birth *
                    <input
                      name="dateOfBirth"
                      type="date"
                      value={formData.dateOfBirth}
                      max={new Date().toISOString().slice(0, 10)}
                      onChange={handleFieldChange}
                      required
                    />
                  </label>

                  <label>
                    Age
                    <input
                      type="number"
                      value={formData.age || ""}
                      readOnly
                      placeholder="Auto calculated"
                    />
                  </label>

                  <label className="guest-form-full">
                    Gender *
                    <select
                      name="gender"
                      value={formData.gender}
                      onChange={handleFieldChange}
                      required
                    >
                      <option value="">Select Gender</option>
                      <option value="MALE">Male</option>
                      <option value="FEMALE">Female</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </label>
                </div>
              </div>

              <div className="guest-form-section">
                <h4>Address Details</h4>

                <div className="guest-form-grid">
                  <label className="guest-form-full">
                    Address Line 1 *
                    <input
                      name="addressLine1"
                      value={formData.addressLine1}
                      onChange={handleFieldChange}
                      placeholder="House No., Building, Street"
                      maxLength={200}
                      required
                    />
                  </label>

                  <label className="guest-form-full">
                    Address Line 2
                    <input
                      name="addressLine2"
                      value={formData.addressLine2}
                      onChange={handleFieldChange}
                      placeholder="Area, Colony, Locality"
                      maxLength={200}
                    />
                  </label>

                  <label className="guest-form-full">
                    Landmark
                    <input
                      name="landmark"
                      value={formData.landmark}
                      onChange={handleFieldChange}
                      placeholder="Nearby landmark"
                      maxLength={150}
                    />
                  </label>

                  <label>
                    City *
                    <input
                      name="city"
                      value={formData.city}
                      onChange={handleFieldChange}
                      required
                    />
                  </label>

                  <label>
                    State *
                    <input
                      name="state"
                      value={formData.state}
                      onChange={handleFieldChange}
                      required
                    />
                  </label>

                  <label>
                    Postal Code *
                    <input
                      name="postalCode"
                      value={formData.postalCode}
                      onChange={handleFieldChange}
                      maxLength={15}
                      required
                    />
                  </label>

                  <label>
                    Country *
                    <input
                      name="country"
                      value={formData.country}
                      onChange={handleFieldChange}
                      required
                    />
                  </label>
                </div>
              </div>

              <div className="guest-modal-actions">
                <button
                  type="button"
                  className="guest-cancel-button"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="guest-primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingGuest
                      ? "Update Guest"
                      : "Add Guest"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* Delete Confirmation */}
      {guestToDelete && (
        <div className="guest-modal-overlay">
          <section
            className="guest-modal guest-confirm-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="guest-delete-title"
          >
            <div className="guest-modal-header">
              <div>
                <h3 id="guest-delete-title">Delete Guest</h3>
                <p>
                  Are you sure you want to delete{" "}
                  <strong>{guestToDelete.name}</strong>?
                </p>
              </div>

              <button
                type="button"
                onClick={() => setGuestToDelete(null)}
                disabled={deleting}
                aria-label="Close confirmation"
              >
                <X size={20} />
              </button>
            </div>

            {deleteError && (
              <div className="guest-error-message">
                {deleteError}
              </div>
            )}

            <div className="guest-modal-actions">
              <button
                type="button"
                className="guest-cancel-button"
                onClick={() => setGuestToDelete(null)}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="guest-danger-button"
                onClick={() => void handleDeleteGuest()}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete Guest"}
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
};

export default GuestListPage;
