
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";

import HomePage from "../features/home/pages/HomePage";
import FeedbackPage from "../features/feedback/pages/FeedbackPage";
import LoginPage from "../features/auth/pages/LoginPage";
import ForgotPasswordPage from "../features/auth/pages/ForgotPasswordPage";
import RegistrationPage from "../features/registration/pages/RegistrationPage";
import AdminDashboard from "../features/AdminDashboard/pages/Dashboard";

import type { User } from "../features/auth/services/authService";

interface AppRoutesProps {
  currentUser: User | null;
  onLoginSuccess: (user: User) => void;
  onNewUserRegistration: () => void;
  onResumeRegistration: (token: string) => void;
  onRegistrationComplete: (user: User) => void;
  onDashboard: () => void;
  onLogout: () => void;
  onViewPublicSite: () => void;
  onRegister: () => void;
  onForgotPassword: () => void;
}

function RegistrationRoute({
  onRegistrationComplete,
}: Pick<AppRoutesProps, "onRegistrationComplete">) {
  const location = useLocation();

  const registrationStep =
    location.state?.registrationStep === 2 ? 2 : 1;

  return (
    <RegistrationPage
      initialStep={registrationStep}
      onRegistrationComplete={onRegistrationComplete}
    />
  );
}

function AppRoutes({
  currentUser,
  onLoginSuccess,
  onNewUserRegistration,
  onResumeRegistration,
  onRegistrationComplete,
  onDashboard,
  onLogout,
  onViewPublicSite,
  onRegister,
  onForgotPassword,
}: AppRoutesProps) {
  const navigate = useNavigate();

  const handleBackToLogin = () => {
    navigate("/login", { replace: true });
  };

  return (
    <Routes>
      {/* Public Home Page */}
      <Route
        path="/"
        element={
          <HomePage
            onRegister={onRegister}
            user={currentUser}
            onLogout={onLogout}
            onDashboard={onDashboard}
          />
        }
      />

      {/* Feedback Page */}
      <Route
        path="/feedback"
        element={
          currentUser?.role === "USER" ? (
            <FeedbackPage
              user={currentUser}
              onDashboard={onDashboard}
              onLogout={onLogout}
            />
          ) : (
            <Navigate
              to={currentUser ? "/" : "/login"}
              replace
            />
          )
        }
      />

      {/* Login Page */}
      <Route
        path="/login"
        element={
          currentUser ? (
            <Navigate to="/" replace />
          ) : (
            <LoginPage
              onLoginSuccess={onLoginSuccess}
              onNewUserRegistration={onNewUserRegistration}
              onResumeRegistration={onResumeRegistration}
              onForgotPassword={onForgotPassword}
            />
          )
        }
      />

      {/* Forgot Password */}
      <Route
        path="/forgot-password"
        element={
          currentUser ? (
            <Navigate to="/" replace />
          ) : (
            <ForgotPasswordPage
              onBackToLogin={handleBackToLogin}
            />
          )
        }
      />

      {/* Registration */}
      <Route
        path="/registration"
        element={
          currentUser ? (
            <Navigate to="/" replace />
          ) : (
            <RegistrationRoute
              onRegistrationComplete={onRegistrationComplete}
            />
          )
        }
      />

      {/* Admin Dashboard */}
      <Route
        path="/admin/dashboard"
        element={
          currentUser?.role === "ADMIN" ? (
            <AdminDashboard
              adminName={currentUser.name}
              users={[]}
              loading={false}
              error={null}
              onLogout={onLogout}
              onViewPublicSite={onViewPublicSite}
            />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />

      {/* Fallback */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}

export default AppRoutes;
