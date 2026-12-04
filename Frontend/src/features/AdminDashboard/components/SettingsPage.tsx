
import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { CalendarDays, Clock3, Save, RefreshCw } from "lucide-react";

import {
  getAdminEventTimer,
  updateAdminEventTimer,
} from "../services/eventTimerService";

import "./SettingsPage.css";

const TIME_ZONE = "Asia/Kolkata";

// Convert backend ISO date into IST date-time for input fields.
const getISTDateTimeValue = (isoDate: string): string => {
  const date = new Date(isoDate);

  if (Number.isNaN(date.getTime())) return "";

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );

  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}`;
};

// Interpret selected date-time as IST (UTC+05:30).
const istInputToISOString = (value: string): string => {
  return new Date(`${value}:00+05:30`).toISOString();
};

// Format event date in IST.
const formatEventDate = (isoDate: string): string => {
  return new Date(isoDate).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: TIME_ZONE,
  });
};

// Format event time in IST.
const formatEventTime = (isoDate: string): string => {
  return new Date(isoDate).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: TIME_ZONE,
  });
};

function SettingsPage() {
  const [eventDateTime, setEventDateTime] = useState("");
  const [savedDateTime, setSavedDateTime] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Load saved event settings.
  const loadSettings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);

      const result = await getAdminEventTimer();

      setEventDateTime(
        getISTDateTimeValue(result.eventDateTime),
      );

      setSavedDateTime(result.eventDateTime);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load event timer settings.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial API loading.
  useEffect(() => {
    let isMounted = true;

    const fetchSettings = async () => {
      try {
        const result = await getAdminEventTimer();

        if (!isMounted) return;

        setEventDateTime(
          getISTDateTimeValue(result.eventDateTime),
        );

        setSavedDateTime(result.eventDateTime);
      } catch (err) {
        if (!isMounted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load event timer settings.",
        );
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    void fetchSettings();

    return () => {
      isMounted = false;
    };
  }, []);

  // Save event date and time.
  const handleSave = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!eventDateTime) {
      setError("Please select event date and time.");
      return;
    }

    const selectedISO = istInputToISOString(eventDateTime);

    if (Number.isNaN(new Date(selectedISO).getTime())) {
      setError("Please enter a valid date and time.");
      return;
    }

    try {
      setSaving(true);
      setError(null);
      setSuccess(null);

      const result = await updateAdminEventTimer(selectedISO);

      setEventDateTime(
        getISTDateTimeValue(result.eventDateTime),
      );

      setSavedDateTime(result.eventDateTime);

      setSuccess(
        "Event date and time updated successfully.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update event timer.",
      );
    } finally {
      setSaving(false);
    }
  };

  const selectedISO = eventDateTime
    ? istInputToISOString(eventDateTime)
    : "";

  const hasChanges =
    savedDateTime === null ||
    !eventDateTime ||
    selectedISO !== new Date(savedDateTime).toISOString();

  return (
    <section className="event-timer-settings">

      {/* Page Heading */}
      <div className="event-timer-settings-heading">
        <div>
          <p className="event-timer-eyebrow">
            CONFIGURATION
          </p>

          <h2>Event Timer Settings</h2>

          <p>
            Manage the event date and time displayed on the public
            KIOXIA Konnect homepage.
          </p>
        </div>

        <button
          type="button"
          className="event-timer-refresh"
          onClick={() => void loadSettings()}
          disabled={loading || saving}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Settings Card */}
      <div className="event-timer-settings-card">

        <div className="event-timer-card-heading">
          <div className="event-timer-card-icon">
            <Clock3 size={21} />
          </div>

          <div>
            <h3>Countdown Configuration</h3>

            <p>
              The homepage countdown will use the date and time
              saved here.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="event-timer-state">
            Loading event settings...
          </div>
        ) : (
          <>
            {/* Error Message */}
            {error && (
              <div
                className="event-timer-alert error"
                role="alert"
              >
                {error}
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div
                className="event-timer-alert success"
                role="status"
              >
                {success}
              </div>
            )}

            <form onSubmit={handleSave}>

              {/* Date and Time Fields */}
              <div className="event-timer-fields">

                <label className="event-timer-field">
                  <span>
                    <CalendarDays size={16} />
                    Event Date
                  </span>

                  <input
                    type="date"
                    value={eventDateTime.slice(0, 10)}
                    onChange={(event) => {
                      const date = event.target.value;

                      const time =
                        eventDateTime.slice(11, 16) || "19:00";

                      setEventDateTime(
                        date ? `${date}T${time}` : "",
                      );

                      setSuccess(null);
                    }}
                    required
                  />
                </label>

                <label className="event-timer-field">
                  <span>
                    <Clock3 size={16} />
                    Event Time
                  </span>

                  <input
                    type="time"
                    value={eventDateTime.slice(11, 16)}
                    onChange={(event) => {
                      const time = event.target.value;

                      const date =
                        eventDateTime.slice(0, 10);

                      setEventDateTime(
                        date ? `${date}T${time}` : "",
                      );

                      setSuccess(null);
                    }}
                    required
                  />
                </label>

              </div>

              {/* Event Preview */}
              {eventDateTime && (
                <div className="event-timer-preview">

                  <span className="event-timer-preview-label">
                    EVENT DATE &amp; TIME PREVIEW (IST)
                  </span>

                  <strong>
                    {formatEventDate(selectedISO)}
                  </strong>

                  <span>
                    {formatEventTime(selectedISO)} Onwards
                  </span>

                </div>
              )}

              {/* Footer */}
              <div className="event-timer-form-footer">

                <p>
                  Event date and time are saved in India Standard
                  Time (IST, UTC+05:30).
                </p>

                <button
                  type="submit"
                  className="event-timer-save"
                  disabled={
                    saving ||
                    !eventDateTime ||
                    !hasChanges
                  }
                >
                  <Save size={17} />

                  {saving
                    ? "Saving..."
                    : "Save Changes"}
                </button>

              </div>

            </form>
          </>
        )}

      </div>
    </section>
  );
}

export default SettingsPage;
