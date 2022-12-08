import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const AuthContext = createContext(null);

async function postJson(path, body) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(body),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.message || "Something went wrong. Please try again.");
    error.details = payload.details || {};
    throw error;
  }
  return payload;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/session", { credentials: "same-origin" })
      .then(async (response) => {
        if (!response.ok) return null;
        const payload = await response.json().catch(() => ({}));
        return payload.user || null;
      })
      .catch(() => null)
      .then((currentUser) => {
        if (cancelled) return;
        setUser(currentUser);
        setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async ({ identifier, password }) => {
    const payload = await postJson("/api/auth/login", { identifier, password });
    setUser(payload.user);
    return payload.user;
  }, []);

  const register = useCallback(async ({ email, phone, password }) => {
    const payload = await postJson("/api/auth/register", { email, phone, password });
    setUser(payload.user);
    return payload.user;
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "same-origin",
    }).catch(() => {});
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, ready, login, register, logout }),
    [user, ready, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
}
