const SESSION_KEY = "voting_session";

export function decodeToken(token) {
  if (!token) return null;
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
}

export function getStoredSession() {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    if (!session?.token) return null;
    const payload = decodeToken(session.token);
    if (payload?.exp && payload.exp * 1000 < Date.now()) {
      clearStoredSession();
      return null;
    }
    return {
      ...session,
      user: {
        id: payload?.user_id,
        username: payload?.username,
        role: payload?.role
      }
    };
  } catch {
    return null;
  }
}

export function storeSession(session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearStoredSession() {
  localStorage.removeItem(SESSION_KEY);
}
