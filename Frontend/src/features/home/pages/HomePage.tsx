
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

import Navbar from "../../common/components/Navbar";
import Footer from "../../common/components/Footer";

import { getPublicEventTimer } from "../../AdminDashboard/services/eventTimerService";

import "./HomePage.css";

interface HomePageProps {
  onRegister?: () => void;
  onDashboard: () => void;
  onLogout: () => void;
  user?: {
    name: string;
    role?: "ADMIN" | "USER";
  } | null;
}

interface Countdown {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
}

const EMPTY_COUNTDOWN: Countdown = {
  days: "00",
  hours: "00",
  minutes: "00",
  seconds: "00",
};

const agenda = [
  { time: "7:00 – 7:15 PM", title: "Registration" },
  { time: "7:15 – 7:30 PM", title: "Welcome Address" },
  { time: "7:30 – 8:00 PM", title: "Session by Mohsin (KIOXIA)" },
  { time: "8:00 – 8:15 PM", title: "Session by WPG" },
  { time: "8:15 – 9:45 PM", title: "Networking and Dinner" },
  { time: "9:45 – 10:00 PM", title: "Closing Notes" },
];

// -----------------------------------------------------
// COUNTDOWN CALCULATION
// -----------------------------------------------------

function getCountdown(eventDateTime: string | null): Countdown {
  if (!eventDateTime) {
    return EMPTY_COUNTDOWN;
  }

  const eventTimestamp = new Date(eventDateTime).getTime();

  if (Number.isNaN(eventTimestamp)) {
    return EMPTY_COUNTDOWN;
  }

  const difference = Math.max(0, eventTimestamp - Date.now());

  const days = Math.floor(
    difference / (1000 * 60 * 60 * 24),
  );

  const hours = Math.floor(
    (difference / (1000 * 60 * 60)) % 24,
  );

  const minutes = Math.floor(
    (difference / (1000 * 60)) % 60,
  );

  const seconds = Math.floor(
    (difference / 1000) % 60,
  );

  return {
    days: String(days).padStart(2, "0"),
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
  };
}

// -----------------------------------------------------
// FORMAT EVENT DATE - IST
// -----------------------------------------------------

function formatEventDate(eventDateTime: string | null): string {
  if (!eventDateTime) {
    return "Loading event date...";
  }

  const date = new Date(eventDateTime);

  if (Number.isNaN(date.getTime())) {
    return "Event date unavailable";
  }

  return date.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

// -----------------------------------------------------
// FORMAT EVENT TIME - IST
// -----------------------------------------------------

function formatEventTime(eventDateTime: string | null): string {
  if (!eventDateTime) {
    return "Loading event time...";
  }

  const date = new Date(eventDateTime);

  if (Number.isNaN(date.getTime())) {
    return "Event time unavailable";
  }

  return (
    date.toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata",
    }) + " Onwards"
  );
}

// -----------------------------------------------------
// HOMEPAGE
// -----------------------------------------------------

function HomePage({
  onRegister,
  onLogout,
  onDashboard,
  user,
}: HomePageProps) {
  const [eventDateTime, setEventDateTime] = useState<string | null>(
    null,
  );

  const [countdown, setCountdown] =
    useState<Countdown>(EMPTY_COUNTDOWN);

  const location = useLocation();

  // ---------------------------------------------------
  // FETCH EVENT TIMER FROM BACKEND
  // ---------------------------------------------------

  useEffect(() => {
    let isMounted = true;

    const loadEventTimer = async () => {
      try {
        const result = await getPublicEventTimer();

        if (isMounted) {
          setEventDateTime(result.eventDateTime);
        }
      } catch (error) {
        console.error("Unable to load event timer:", error);
      }
    };

    void loadEventTimer();

    return () => {
      isMounted = false;
    };
  }, []);

  // ---------------------------------------------------
  // UPDATE COUNTDOWN EVERY SECOND
  // ---------------------------------------------------

  useEffect(() => {
    if (!eventDateTime) {
      return;
    }

    const updateCountdown = () => {
      setCountdown(getCountdown(eventDateTime));
    };

    updateCountdown();

    const timer = window.setInterval(
      updateCountdown,
      1000,
    );

    return () => window.clearInterval(timer);
  }, [eventDateTime]);

  // ---------------------------------------------------
  // HANDLE URL HASH SCROLL
  // ---------------------------------------------------

  useEffect(() => {
    if (location.hash) {
      const section = location.hash.substring(1);

      requestAnimationFrame(() => {
        document.getElementById(section)?.scrollIntoView({
          behavior: "smooth",
        });
      });
    }
  }, [location.hash]);

  // ---------------------------------------------------
  // SCROLL TO SECTION
  // ---------------------------------------------------

  const scrollToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: "smooth",
    });
  };

  return (
    <main className="home-page">
      <Navbar
        user={user}
        onDashboard={onDashboard}
        onLogout={onLogout}
      />

      {/* Hero */}
      <section className="hero-section" id="home">
        <div className="circuit-background" aria-hidden="true">
          {Array.from({ length: 14 }, (_, index) => (
            <span
              className={`circuit-line circuit-line-${index + 1}`}
              key={index}
            />
          ))}
        </div>

        <div className="hero-glow" />

        <div className="hero-inner">
          <div className="hero-content">
            <p className="hero-eyebrow">
              <span /> KIOXIA + WPG PRESENTS
            </p>

            <h1>
              KIOXIA
              <br />
              KONN<span className="hero-x">E</span>CT
            </h1>

            <p className="hero-description">Some</p>

            <p className="hero-description hero-description-secondary">
              Join the memory revolution. Meet technology leaders and
              innovators for inspiring keynotes and meaningful networking,
              and help us shape the future of flash storage.
            </p>

            <div className="hero-event-meta">
              <div className="hero-meta-item">
                <span className="meta-icon">▦</span>
                <span>{formatEventDate(eventDateTime)}</span>
              </div>

              <div className="hero-meta-item">
                <span className="meta-icon">◷</span>
                <span>{formatEventTime(eventDateTime)}</span>
              </div>
            </div>

            <div className="hero-location">
              <span className="meta-icon location-icon">⌖</span>
              <span>
                Lutyens Lounge, Eros Hotel, Nehru Place, New Delhi
              </span>
            </div>

            <div className="hero-actions">
              {!user && (
                <button
                  type="button"
                  className="gold-button"
                  onClick={onRegister}
                >
                  Register Now
                </button>
              )}

              <button
                type="button"
                className="outline-button"
                onClick={() => scrollToSection("agenda")}
              >
                View Agenda
              </button>
            </div>
          </div>

          <div className="countdown-card">
            <p className="countdown-heading">EVENT STARTS IN</p>

            <div className="countdown-grid">
              {[
                { value: countdown.days, label: "DAYS" },
                { value: countdown.hours, label: "HOURS" },
                { value: countdown.minutes, label: "MINS" },
                { value: countdown.seconds, label: "SECS" },
              ].map((item) => (
                <div className="countdown-item" key={item.label}>
                  <strong>{item.value}</strong>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Why Attend */}
      <section className="why-attend-section">
        <div className="section-heading centered-heading">
          <p className="section-eyebrow">
            <span /> WHY ATTEND
          </p>

          <h2>Built for innovators and decision makers</h2>
        </div>

        <div className="benefit-cards">
          <article className="benefit-card">
            <div className="benefit-icon">✦</div>
            <h3>Executive Insights</h3>
            <p>
              Focus on the exclusive session by Mohsin (KIOXIA)
              and the collaboration with WPG.
            </p>
          </article>

          <article className="benefit-card">
            <div className="benefit-icon">♟</div>
            <h3>Premium Networking</h3>
            <p>
              Connect with KIOXIA and WPG leaders over conversation
              and dinner.
            </p>
          </article>
        </div>
      </section>

      {/* Agenda */}
      <section className="agenda-section" id="agenda">
        <div className="section-inner">
          <div className="section-heading">
            <p className="section-eyebrow">
              <span /> AGENDA
            </p>

            <h2>
              An evening of insight and
              <br />
              innovation
            </h2>
          </div>

          <div className="agenda-table">
            {agenda.map((item) => (
              <div className="agenda-row" key={item.time}>
                <span className="agenda-time">{item.time}</span>
                <span className="agenda-title">{item.title}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Venue and RSVP */}
      <section className="venue-section" id="venue">
        <div className="venue-inner">
          <div className="venue-details">
            <p className="section-eyebrow">
              <span /> VENUE
            </p>

            <h3>Lutyens Lounge, Eros Hotel</h3>
            <p>Nehru Place, New Delhi</p>
          </div>

          <div className="rsvp-card" id="contact">
            <h3>RSVP &amp; Event Queries</h3>

            <p>Mohsin (KIOXIA): +91 0101010101</p>
            <p>Mohsin (WPG): +91 0101010101</p>
          </div>
        </div>
      </section>

      {/* Join Us */}
      {!user && (
        <section className="join-section">
          <p className="section-eyebrow">
            <span /> JOIN US
          </p>

          <h2>Ready to be part of KIOXIA Konnect 2027?</h2>

          <button
            type="button"
            className="gold-button"
            onClick={onRegister}
          >
            Register Now
          </button>
        </section>
      )}

      <Footer user={user} onRegister={onRegister} />
    </main>
  );
}

export default HomePage;
