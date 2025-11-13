"use client";
import { createContext, useContext, useState } from "react";
import { loginService } from "@/services/authService";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const username = localStorage.getItem("username");
      return username ? { username } : null;
    } catch {
      return null;
    }
  });
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      const token = localStorage.getItem("token");
      const username = localStorage.getItem("username");
      return Boolean(token && username);
    } catch {
      return false;
    }
  });

  const login = async (usuario, senha) => {
    const data = await loginService(usuario, senha);

    if (data?.token) {
      localStorage.setItem("token", data.token);
      // Resolve o username: usa o retornado pelo backend ou decodifica do JWT
      let resolvedUsername = data.username;
      if (!resolvedUsername) {
        try {
          const [, payloadB64] = data.token.split(".");
          const base64 = payloadB64.replace(/-/g, "+").replace(/_/g, "/");
          const pad =
            base64.length % 4 === 0 ? "" : "=".repeat(4 - (base64.length % 4));
          const json = atob(base64 + pad);
          const payload = JSON.parse(json);
          resolvedUsername =
            payload?.sub || payload?.name || payload?.preferred_username || "";
        } catch {}
      }
      if (resolvedUsername) {
        localStorage.setItem("username", resolvedUsername);
      }

      // Também grava em cookie para o proxy/middleware server-side
      try {
        document.cookie = `token=${data.token}; Path=/; SameSite=Lax`;
      } catch {}

      setUser({ username: resolvedUsername });
      setIsAuthenticated(true);
    } else {
      throw new Error("Falha no login");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    try {
      document.cookie = "token=; Path=/; Max-Age=0; SameSite=Lax";
    } catch {}
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => useContext(AuthContext);
export const useAuth = () => useContext(AuthContext);
