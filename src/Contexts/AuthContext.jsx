import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { setAuthFailureHandler } from "../Services/api";

const AuthContext = createContext();

const readStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  // Read the saved session once on first render, so protected pages
  // never flash a logged-out state.
  const [user, setUser] = useState(readStoredUser);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  }, []);

  useEffect(() => {
    setAuthFailureHandler(logout);
    return () => setAuthFailureHandler(null);
  }, [logout]);

  /** Saves the session returned by login/register ({ accessToken, email, name, role, ... }). */
  const login = useCallback((userData) => {
    if (userData?.accessToken) {
      localStorage.setItem("token", userData.accessToken);
    }
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading: false, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);

/** Best available first name for greetings. */
// eslint-disable-next-line react-refresh/only-export-components
export const displayName = (user) =>
  user?.name || user?.firstName || user?.email?.split("@")[0] || "";
