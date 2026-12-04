
import React from "react";

import type {
  RegisteredUser,
} from "../services/dashboardService";

interface RegistrationTableProps {
  users: RegisteredUser[];
  loading: boolean;
  error: string | null;
}

const RegistrationTable: React.FC<RegistrationTableProps> = ({
  users,
  loading,
  error,
}) => {
  return (
    <section className="dashboard-panel">
      <div className="dashboard-panel-header">
        <div>
          <h2>Recent Registrations</h2>
          <p>Latest users registered for KIOXIA KONNECT</p>
        </div>

        <span className="dashboard-panel-count">
          {users.length} Users
        </span>
      </div>

      {loading ? (
        <div className="dashboard-table-state">
          Loading registrations...
        </div>
      ) : error ? (
        <div className="dashboard-table-state dashboard-error-state">
          {error}
        </div>
      ) : users.length === 0 ? (
        <div className="dashboard-table-state">
          <span className="dashboard-empty-icon">♙</span>
          <strong>No registrations found</strong>
          <p>Registered users will appear here.</p>
        </div>
      ) : (
        <div className="dashboard-table-wrapper">
          <table className="dashboard-registration-table">
            <thead>
              <tr>
                <th>NAME</th>
                <th>EMAIL</th>
                <th>MOBILE</th>
                <th>REGISTERED ON</th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div className="dashboard-table-user">
                      <span className="dashboard-table-avatar">
                        {user.name.charAt(0).toUpperCase()}
                      </span>

                      <strong>{user.name}</strong>
                    </div>
                  </td>

                  <td>{user.email || "—"}</td>

                  <td>{user.mobile || "—"}</td>

                  <td>
                    {user.createdAt
                      ? new Date(
                          user.createdAt,
                        ).toLocaleString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default RegistrationTable;
