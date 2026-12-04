import { useNavigate } from "react-router-dom";
import "./Footer.css";

interface FooterProps {
  user?: {
    name: string;
    role?: "ADMIN" | "USER";
  } | null;
  onRegister?: () => void;
}

function Footer({ user, onRegister }: FooterProps) {
  const navigate = useNavigate();

  const goToSection = (section: string) => {
    if (window.location.pathname !== "/") {
      navigate(`/#${section}`);
      return;
    }

    document.getElementById(section)?.scrollIntoView({
      behavior: "smooth",
    });
  };

  return (
    <footer className="home-footer">
      <div className="footer-inner">
        <div className="footer-brand-column">
          <div className="footer-brand">
            <span className="home-kioxia-logo">
              KIO<span>X</span>IA
            </span>

            <span className="brand-divider" />

            <span className="wpg-logo">WPG</span>
          </div>

          <p>Some partnerships</p>

          <div className="social-links">
            <a href="https://www.linkedin.com/" aria-label="LinkedIn">
              in
            </a>

            <a href="https://x.com/" aria-label="X">
              X
            </a>

            <a href="https://www.youtube.com/" aria-label="YouTube">
              ▶
            </a>
          </div>
        </div>

        <div className="footer-link-column">
          <h4>EVENT</h4>

          <button type="button" onClick={() => goToSection("agenda")}>
            Agenda
          </button>

          <button type="button" onClick={() => goToSection("venue")}>
            Venue
          </button>

          {!user && (
            <button type="button" onClick={onRegister}>
              Register
            </button>
          )}

          {user?.role === "USER" && (
            <button
              type="button"
              onClick={() => navigate("/feedback")}
            >
              Feedback
            </button>
          )}
        </div>

        <div className="footer-contact-column">
          <h4>CONTACT</h4>
          <p>Mohsin</p>
          <p>+91 00007 00007</p>
          <p>KIOXIA India</p>
        </div>
      </div>

      <div className="footer-bottom">
        Copyright © 2026 KIOXIA
      </div>
    </footer>
  );
}

export default Footer;