import { createContext, useContext, useEffect, useState } from "react";
import { apiFetch, resetCsrf } from "../services/api";
const AuthContext = createContext();
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [connectionError, setConnectionError] = useState("");
  async function restore() {
    setLoading(true);
    setConnectionError("");
    try {
      setUser(await apiFetch("/api/auth/me"));
    } catch (error) {
      if (error.status !== 401) setConnectionError(error.message);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    restore();
    const expired = () => {
      setUser(null);
      resetCsrf();
    };
    window.addEventListener("neoagro:session-expired", expired);
    return () => window.removeEventListener("neoagro:session-expired", expired);
  }, []);
  async function login(email, senha) {
    const user = await apiFetch("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, senha }),
    });
    resetCsrf();
    setConnectionError("");
    setUser(user);
  }
  async function logout() {
    await apiFetch("/api/auth/logout", { method: "POST" });
    resetCsrf();
    setUser(null);
  }
  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        connectionError,
        restore,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
export const useAuth = () => useContext(AuthContext);
