
import React from "react";

interface HeaderProps {
  adminName: string;
  pageTitle: string;
  onMenuClick: () => void;
}

const Header: React.FC<HeaderProps> = ({
  adminName,
  pageTitle,
  onMenuClick,
}) => {
  return (
    <header className="dashboard-header">
      <div className="dashboard-header-left">
        <button
          type="button"
          className="dashboard-menu-button"
          onClick={onMenuClick}
          aria-label="Open sidebar"
          aria-expanded="false"
        >
          ☰
        </button>

        <div>
          <p className="dashboard-header-breadcrumb">
            KIOXIA KONNECT / ADMIN
          </p>

          <h1>{pageTitle}</h1>
        </div>
      </div>

      <div className="dashboard-header-actions">
        <div className="dashboard-admin-profile">
          <div className="dashboard-admin-avatar">
            {adminName.charAt(0).toUpperCase()}
          </div>

          <div className="dashboard-admin-info">
            <strong>{adminName}</strong>
            <span>Administrator</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
