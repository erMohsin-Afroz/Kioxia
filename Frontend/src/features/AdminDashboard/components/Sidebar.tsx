
import React from "react";

interface SidebarProps {
  activeItem: string;
  isOpen: boolean;
  onNavigate: (item: string) => void;
  onViewPublicSite: () => void;
  onClose: () => void;
}

const navigationItems = [
  { label: "Dashboard", icon: "▦" },
  { label: "Registrations", icon: "♙" },
  { label: "Feedback", icon: "✉" },
  { label: "Guest List", icon: "♧" },
  { label: "Settings", icon: "⚙" },
];

const Sidebar: React.FC<SidebarProps> = ({
  activeItem,
  isOpen,
  onNavigate,
  onViewPublicSite,
  onClose,
}) => {
  const handleNavigate = (item: string) => {
    onNavigate(item);
    onClose();
  };

  return (
    <aside
      className={`dashboard-sidebar ${isOpen ? "is-open" : ""}`}
    >
      <div className="dashboard-sidebar-brand">
        <div>
          <span className="dashboard-brand-name">
            KIO<span>X</span>IA
          </span>
          <span className="dashboard-brand-subtitle">
            KONNECT
          </span>
        </div>

        <button
          type="button"
          className="dashboard-sidebar-close"
          onClick={onClose}
          aria-label="Close sidebar"
        >
          ×
        </button>
      </div>

      <div className="dashboard-sidebar-section">
        <p className="dashboard-sidebar-label">MAIN MENU</p>

        <nav className="dashboard-sidebar-nav">
          {navigationItems.map((item) => (
            <button
              key={item.label}
              type="button"
              className={`dashboard-nav-item ${
                activeItem === item.label ? "active" : ""
              }`}
              onClick={() => handleNavigate(item.label)}
            >
              <span className="dashboard-nav-icon">
                {item.icon}
              </span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </div>

      <div className="dashboard-sidebar-bottom">
        <button
          type="button"
          className="dashboard-public-site-button"
          onClick={() => {
            onViewPublicSite();
            onClose();
          }}
        >
          <span>↗</span>
          View Public Site
        </button>

        <div className="dashboard-sidebar-footer">
          <span className="dashboard-footer-dot" />
          Admin Portal
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
