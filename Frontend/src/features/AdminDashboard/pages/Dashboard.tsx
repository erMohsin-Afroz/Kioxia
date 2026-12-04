
import React, { useEffect, useState } from "react";

import DashboardSidebar from "../components/Sidebar";
import DashboardHeader from "../components/Header";
import StatCard from "../components/StatCard";
import RegistrationTable from "../components/RegistrationTable";
import RegistrationsPage from "../components/RegistrationsPage";
import FeedbackPage from "../components/FeedbackPage";
import SettingsPage from "../components/SettingsPage";

import { getDashboardData } from "../services/dashboardService";

import type {
  DashboardData,
  RegisteredUser,
} from "../services/dashboardService";

import "../AdminDashboard.css";

interface AdminDashboardProps {
  adminName: string;
  users?: RegisteredUser[];
  loading?: boolean;
  error?: string | null;
  onLogout: () => void;
  onViewPublicSite: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({
  adminName,
  users = [],
  onViewPublicSite,
}) => {
  const [activeItem, setActiveItem] = useState("Dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [dashboardData, setDashboardData] =
    useState<DashboardData | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError(null);

        const data = await getDashboardData();

        if (isMounted) {
          setDashboardData(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load dashboard.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    void loadDashboard();

    return () => {
      isMounted = false;
    };
  }, []);

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  const registrations = dashboardData?.registrations ?? users;

  const stats = [
    {
      title: "Total Registrations",
      value: dashboardData?.totalRegistrations ?? "—",
      description: "Completed registrations",
      icon: "♙",
      accent: "gold" as const,
    },
    {
      title: "Marketing Opt-ins",
      value: dashboardData?.marketingOptIns ?? "—",
      description: "Data not available",
      icon: "✉",
      accent: "purple" as const,
    },
    {
      title: "Feedback Responses",
      value: dashboardData?.feedbackResponses ?? "—",
      description: "Data not available",
      icon: "☷",
      accent: "blue" as const,
    },
    {
      title: "Average Rating",
      value:
        dashboardData?.averageRating != null
          ? `${dashboardData.averageRating.toFixed(1)} / 5`
          : "—",
      description: "Data not available",
      icon: "☆",
      accent: "green" as const,
    },
  ];

  const registrationDays =
    dashboardData?.registrationsLast7Days ?? [];

  const maxRegistrationCount = Math.max(
    1,
    ...registrationDays.map((day) => day.count),
  );

  const pageTitle =
    activeItem === "Dashboard"
      ? "Dashboard"
      : activeItem;

  return (
    <div className="admin-dashboard">
      <DashboardSidebar
        activeItem={activeItem}
        isOpen={isSidebarOpen}
        onNavigate={setActiveItem}
        onViewPublicSite={onViewPublicSite}
        onClose={closeSidebar}
      />

      {isSidebarOpen && (
        <button
          type="button"
          className="dashboard-sidebar-overlay"
          onClick={closeSidebar}
          aria-label="Close sidebar"
        />
      )}

      <main className="dashboard-main">
        <DashboardHeader
          adminName={adminName}
          pageTitle={pageTitle}
          onMenuClick={() => setIsSidebarOpen(true)}
        />

        <div className="dashboard-content">
          {activeItem === "Dashboard" ? (
            <>
              <section className="dashboard-welcome">
                <div>
                  <h2>Welcome back, {adminName}!</h2>
                  <p>
                    Here is what's happening with your event.
                  </p>
                </div>

                <span className="dashboard-live-status">
                  <span />
                  Live Dashboard
                </span>
              </section>

              {error && (
                <div className="dashboard-error-state">
                  {error}
                </div>
              )}

              <section className="dashboard-stats-grid">
                {stats.map((stat) => (
                  <StatCard
                    key={stat.title}
                    {...stat}
                    value={loading ? "..." : stat.value}
                  />
                ))}
              </section>

              <section className="dashboard-charts-grid">
                <div className="dashboard-panel dashboard-chart-panel">
                  <div className="dashboard-panel-header">
                    <div>
                      <h2>Registrations — Last 7 Days</h2>
                      <p>Daily completed registrations</p>
                    </div>
                  </div>

                  {loading ? (
                    <div className="dashboard-chart-empty">
                      Loading registration activity...
                    </div>
                  ) : registrationDays.length > 0 ? (
                    <div className="dashboard-bar-chart">
                      {registrationDays.map((day) => {
                        const height =
                          (day.count / maxRegistrationCount) * 100;

                        return (
                          <div
                            className="dashboard-bar-item"
                            key={day.date}
                          >
                            {/* Bar area and dynamically positioned count */}
                            <div className="dashboard-bar-area">
                              <strong
                                className="dashboard-bar-count"
                                style={{
                                  bottom: `calc(${height}% + 8px)`,
                                }}
                              >
                                {day.count}
                              </strong>

                              <div className="dashboard-bar-track">
                                {day.count > 0 && (
                                  <div
                                    className="dashboard-bar-fill"
                                    style={{
                                      height: `${height}%`,
                                    }}
                                  />
                                )}
                              </div>
                            </div>

                            <span>
                              {new Date(
                                `${day.date}T00:00:00`,
                              ).toLocaleDateString("en-IN", {
                                weekday: "short",
                              })}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="dashboard-chart-empty">
                      No registration data available.
                    </div>
                  )}
                </div>

                <div className="dashboard-panel dashboard-chart-panel">
                  <div className="dashboard-panel-header">
                    <div>
                      <h2>Overall Rating Distribution</h2>
                      <p>Feedback ratings</p>
                    </div>
                  </div>

                  {dashboardData?.ratingDistribution.length ? (
                    <div className="dashboard-rating-list">
                      {[5, 4, 3, 2, 1].map((rating) => {
                        const item =
                          dashboardData.ratingDistribution.find(
                            (entry) => entry.rating === rating,
                          );

                        const count = item?.count ?? 0;

                        const maximum = Math.max(
                          1,
                          ...dashboardData.ratingDistribution.map(
                            (entry) => entry.count,
                          ),
                        );

                        return (
                          <div
                            className="dashboard-rating-row"
                            key={rating}
                          >
                            <strong>
                              {"★".repeat(rating)}
                            </strong>

                            <div className="dashboard-rating-track">
                              <div
                                className="dashboard-rating-fill"
                                style={{
                                  width: `${(count / maximum) * 100}%`,
                                }}
                              />
                            </div>

                            <span>{count}</span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="dashboard-chart-empty">
                      Rating data is not available.
                    </div>
                  )}
                </div>
              </section>

              <section className="dashboard-bottom-grid">
                <RegistrationTable
                  users={registrations}
                  loading={loading}
                  error={error}
                />

                <div className="dashboard-panel">
                  <div className="dashboard-panel-header">
                    <div>
                      <h2>Upcoming Birthdays</h2>
                      <p>Birthdays in the next 30 days</p>
                    </div>
                  </div>

                  {loading ? (
                    <div className="dashboard-table-state">
                      Loading birthdays...
                    </div>
                  ) : dashboardData?.upcomingBirthdays.length ? (
                    <div className="dashboard-birthday-list">
                      {dashboardData.upcomingBirthdays.map(
                        (birthday) => (
                          <div
                            className="dashboard-birthday-row"
                            key={birthday.id}
                          >
                            <div>
                              <strong>{birthday.name}</strong>
                              <span>
                                {new Date(
                                  birthday.nextBirthday,
                                ).toLocaleDateString("en-IN", {
                                  day: "numeric",
                                  month: "short",
                                })}
                              </span>
                            </div>

                            <small>
                              {birthday.daysUntilBirthday === 0
                                ? "Today"
                                : `${birthday.daysUntilBirthday} days`}
                            </small>
                          </div>
                        ),
                      )}
                    </div>
                  ) : (
                    <div className="dashboard-table-state">
                      No upcoming birthdays in the next 30 days.
                    </div>
                  )}
                </div>
              </section>
            </>
          ) : activeItem === "Registrations" ? (
            <RegistrationsPage />
          ) : activeItem === "Feedback" ? (
            <FeedbackPage />
          ) : activeItem === "Settings" ? (
            <SettingsPage />
          ) : (
            <section className="dashboard-panel dashboard-section-placeholder">
              <h2>{activeItem}</h2>
              <p>
                This section will be implemented separately.
              </p>
            </section>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
