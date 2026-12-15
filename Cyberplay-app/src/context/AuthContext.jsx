import { createContext, useContext, useEffect, useState } from "react";
import { authApi } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [player, setPlayer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function checkSession() {
      try {
        const data = await authApi.getCurrentPlayer();

        if (active) {
          setPlayer(data.player);
        }
      } catch {
        if (active) {
          setPlayer(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    checkSession();

    return () => {
      active = false;
    };
  }, []);

  async function register(username, email, password) {
    const data = await authApi.register(username, email, password);
    setPlayer(data.player);
    return data;
  }

  async function login(email, password) {
    const data = await authApi.login(email, password);
    setPlayer(data.player);
    return data;
  }

  async function logout() {
    await authApi.logout();
    setPlayer(null);
  }

  const value = {
    player,
    loading,
    isAuthenticated: Boolean(player),
    register,
    login,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}
