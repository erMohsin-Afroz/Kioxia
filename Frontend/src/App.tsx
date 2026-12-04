
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import AppRoutes from "./routes/AppRoutes";

import {
  restoreSession,
  logoutUser,
  type User,
} from "./features/auth/services/authService";

import {
  setRegistrationToken,
  clearRegistrationSession,
} from "./features/registration/services/registrationService";

let sessionRestorePromise: Promise<User | null> | null = null;

const getRestoredSession = (): Promise<User | null> => {
  if (!sessionRestorePromise) {
    sessionRestorePromise = restoreSession().finally(() => {
      sessionRestorePromise = null;
    });
  }

  return sessionRestorePromise;
};

function App() {
  const navigate = useNavigate();

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const checkSession = async () => {
      try {
        const user = await getRestoredSession();

        if (isMounted) {
          setCurrentUser(user);
        }
      } catch (error) {
        console.error("Session restoration failed:", error);

        if (isMounted) {
          setCurrentUser(null);
        }
      } finally {
        if (isMounted) {
          setIsCheckingSession(false);
        }
      }
    };

    void checkSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleLoginSuccess = useCallback(
    (user: User) => {
      setCurrentUser(user);
      clearRegistrationSession();
      navigate("/", { replace: true });
    },
    [navigate],
  );

  const handleRegister = useCallback(() => {
    navigate("/login");
  }, [navigate]);

  const handleNewUserRegistration = useCallback(() => {
    clearRegistrationSession();

    navigate("/registration", {
      state: { registrationStep: 1 },
    });
  }, [navigate]);

  const handleResumeRegistration = useCallback(
    (token: string) => {
      setRegistrationToken(token);

      navigate("/registration", {
        state: { registrationStep: 2 },
      });
    },
    [navigate],
  );

  const handleRegistrationComplete = useCallback(
    (user: User) => {
      setCurrentUser(user);
      clearRegistrationSession();
      navigate("/", { replace: true });
    },
    [navigate],
  );

  const handleDashboard = useCallback(() => {
    if (currentUser?.role !== "ADMIN") {
      navigate("/", { replace: true });
      return;
    }

    navigate("/admin/dashboard");
  }, [currentUser, navigate]);

  const handleViewPublicSite = useCallback(() => {
    navigate("/");
  }, [navigate]);

  const handleForgotPassword = useCallback(() => {
    navigate("/forgot-password");
  }, [navigate]);

  const handleLogout = useCallback(async () => {
    try {
      await logoutUser();

      setCurrentUser(null);
      clearRegistrationSession();

      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
      window.alert("Unable to logout. Please try again.");
    }
  }, [navigate]);

  if (isCheckingSession) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#050505",
          color: "#d9a441",
          fontSize: "14px",
        }}
      >
        Checking session...
      </div>
    );
  }

  return (
    <AppRoutes
      currentUser={currentUser}
      onLoginSuccess={handleLoginSuccess}
      onNewUserRegistration={handleNewUserRegistration}
      onResumeRegistration={handleResumeRegistration}
      onRegistrationComplete={handleRegistrationComplete}
      onDashboard={handleDashboard}
      onLogout={handleLogout}
      onViewPublicSite={handleViewPublicSite}
      onRegister={handleRegister}
      onForgotPassword={handleForgotPassword}
    />
  );
}

export default App;
