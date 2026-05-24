import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import { api, ApiError } from "./services/api";
import { decodeToken, getStoredSession, storeSession, clearStoredSession } from "./services/auth";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import VoterDashboard from "./pages/voter/VoterDashboard";
import VoterProfile from "./pages/voter/VoterProfile";
import VoterHistory from "./pages/voter/VoterHistory";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminElections from "./pages/admin/AdminElections";
import AdminCandidates from "./pages/admin/AdminCandidates";
import AdminReports from "./pages/admin/AdminReports";

const routes = {
  "/login": LoginPage,
  "/register": RegisterPage,
  "/voter": VoterDashboard,
  "/voter/profile": VoterProfile,
  "/voter/history": VoterHistory,
  "/admin": AdminDashboard,
  "/admin/elections": AdminElections,
  "/admin/candidates": AdminCandidates,
  "/admin/reports": AdminReports
};

function normalizePath() {
  const path = window.location.hash.replace("#", "") || "/login";
  return routes[path] ? path : "/login";
}

function App() {
  const [path, setPath] = useState(normalizePath);
  const [session, setSession] = useState(getStoredSession);
  const [toast, setToast] = useState("");

  useEffect(() => {
    const onHashChange = () => setPath(normalizePath());
    window.addEventListener("hashchange", onHashChange);
    if (!window.location.hash) window.location.hash = "#/login";
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const auth = useMemo(() => {
    const login = async (credentials) => {
      const data = await api.post("/api/auth/login", credentials);
      const payload = decodeToken(data.token);
      const nextSession = {
        token: data.token,
        role: data.role,
        user: {
          id: payload?.user_id,
          username: payload?.username,
          role: data.role
        }
      };
      storeSession(nextSession);
      setSession(nextSession);
      window.location.hash = data.role === "admin" ? "#/admin" : "#/voter";
    };

    const logout = () => {
      clearStoredSession();
      setSession(null);
      window.location.hash = "#/login";
    };

    return { session, login, logout };
  }, [session]);

  useEffect(() => {
    const publicPage = path === "/login" || path === "/register";
    if (!session && !publicPage) window.location.hash = "#/login";
    if (session?.role === "admin" && path.startsWith("/voter")) window.location.hash = "#/admin";
    if (session?.role === "voter" && path.startsWith("/admin")) window.location.hash = "#/voter";
  }, [path, session]);

  const Page = routes[path] || LoginPage;

  const showMessage = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 3200);
  };

  const appContext = {
    auth,
    session,
    showMessage,
    handleError(error) {
      const message = error instanceof ApiError ? error.message : "Something went wrong.";
      showMessage(message);
    }
  };

  return (
    <>
      <Page app={appContext} />
      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
