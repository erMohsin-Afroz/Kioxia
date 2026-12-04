import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./Navbar.css";

interface NavbarProps {
  user?: {
    name: string;
    role?: "ADMIN" | "USER";
  } | null;
  onDashboard: () => void;
  onLogout: () => void;
}

function Navbar({ user, onDashboard, onLogout }: NavbarProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const goToSection = (section: string) => {
    setIsMobileMenuOpen(false);

    if (location.pathname !== "/") {
      navigate(`/#${section}`);
      return;
    }

    document.getElementById(section)?.scrollIntoView({
      behavior: "smooth",
    });
  };

  const goToFeedback = () => {
    setIsMobileMenuOpen(false);
    setIsProfileMenuOpen(false);
    navigate("/feedback");
  };

  return (
    <header className="home-header">
      <div className="home-header-inner">
        <button
          type="button"
          className="home-brand"
          aria-label="KIOXIA KONNECT Home"
          onClick={() => navigate("/")}
        >
          <span className="home-kioxia-logo">
            KIO<span>X</span>IA
          </span>

          <span className="brand-divider" />

          <span className="wpg-logo">WPG</span>
        </button>

        <div className="home-header-actions">
          <nav
            className={`home-navigation${isMobileMenuOpen ? " is-open" : ""}`}
            id="home-navigation"
            aria-label="Main navigation"
          >
            <button
              type="button"
              className={location.pathname === "/" ? "active" : ""}
              onClick={() => {
                navigate("/");
                setIsMobileMenuOpen(false);
              }}
            >
              Home
            </button>

            <button type="button" onClick={() => goToSection("agenda")}>
              Agenda
            </button>

            <button type="button" onClick={() => goToSection("venue")}>
              Venue
            </button>

            {user?.role === "USER" && (
              <button
                type="button"
                className="feedback-link"
                onClick={goToFeedback}
              >
                Feedback
              </button>
            )}
          </nav>

          {user && (
            <div className="home-user-profile">
              <button
                type="button"
                className="home-user-profile-button"
                onClick={() =>
                  setIsProfileMenuOpen((previous) => !previous)
                }
                aria-expanded={isProfileMenuOpen}
                aria-haspopup="true"
              >
                <div className="home-user-avatar">
                  <svg
                    viewBox="0 0 24 24"
                    width="20"
                    height="20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="8" r="4" />
                    <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
                  </svg>
                </div>

                <span className="home-user-name">{user.name}</span>
                <span className="home-user-chevron" aria-hidden="true" />
              </button>

              {isProfileMenuOpen && (
                <div className="home-user-dropdown">
                  <div className="home-dropdown-user">
                    <strong>{user.name}</strong>
                    <span>
                      {user.role === "ADMIN"
                        ? "Administrator"
                        : "Registered User"}
                    </span>
                  </div>

                  {user.role === "ADMIN" && (
                    <button
                      type="button"
                      className="home-dropdown-item"
                      onClick={() => {
                        setIsProfileMenuOpen(false);
                        onDashboard();
                      }}
                    >
                      <span>▦</span>
                      Dashboard
                    </button>
                  )}

                  <button
                    type="button"
                    className="home-logout-button"
                    onClick={onLogout}
                  >
                    <span>↪</span>
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            className={`home-menu-toggle${isMobileMenuOpen ? " is-open" : ""}`}
            aria-label={
              isMobileMenuOpen
                ? "Close navigation menu"
                : "Open navigation menu"
            }
            aria-controls="home-navigation"
            aria-expanded={isMobileMenuOpen}
            onClick={() =>
              setIsMobileMenuOpen((previous) => !previous)
            }
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;