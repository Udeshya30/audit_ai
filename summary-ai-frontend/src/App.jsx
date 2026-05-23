import { useEffect, useState } from "react";
import { clearStoredAuth, fetchMe, getStoredAuth, logout, storeAuth } from "./api/auditApi";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";

function App() {
  const [auth, setAuth] = useState(() => getStoredAuth());
  const [checkingSession, setCheckingSession] = useState(() => !!getStoredAuth()?.access_token);

  useEffect(() => {
    const storedAuth = getStoredAuth();
    if (!storedAuth?.access_token) {
      return;
    }

    fetchMe()
      .then((res) => {
        const nextAuth = { ...storedAuth, user: res.data.user };
        storeAuth(nextAuth);
        setAuth(nextAuth);
      })
      .catch(() => {
        clearStoredAuth();
        setAuth(null);
      })
      .finally(() => setCheckingSession(false));
  }, []);

  const handleAuthSuccess = (nextAuth) => {
    storeAuth(nextAuth);
    setAuth(nextAuth);
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      // The local session should still be cleared if the server is unavailable.
    }
    clearStoredAuth();
    setAuth(null);
  };

  if (checkingSession) {
    return (
      <div className="app-loading">
        <span>AuditAI</span>
      </div>
    );
  }

  if (!auth?.access_token) {
    return <AuthPage onAuthSuccess={handleAuthSuccess} />;
  }

  return <Dashboard user={auth.user} onLogout={handleLogout} />;
}

export default App;
