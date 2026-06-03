import React, { createContext, useState, useEffect, useCallback } from "react";
import {
  getStoredUser,
  getStoredToken,
  initAxiosToken,
  logout as serviceLogout,
  fetchMenusAndPermissions,
} from "@/services/authService";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]                     = useState(null);
  const [token, setToken]                   = useState(null);
  const [menus, setMenus]                   = useState([]);
  const [menusLoading, setMenusLoading]     = useState(false);
  const [menusError, setMenusError]         = useState(null);
  const [isInitialized, setIsInitialized]   = useState(false);

  useEffect(() => {
    const storedUser  = getStoredUser();
    const storedToken = getStoredToken();

    if (storedUser && storedToken) {
      setUser(storedUser);
      setToken(storedToken);
      initAxiosToken();

      try {
        const raw = localStorage.getItem("ibos_menus");
        setMenus(raw ? JSON.parse(raw) : []);
      } catch {
        setMenus([]);
      }

      setMenusLoading(true);
      fetchMenusAndPermissions(storedUser, storedToken)
        .then(({ menus: freshMenus, menusError: err }) => {
          setMenus(freshMenus);
          setMenusError(err || null);
        })
        .catch(() => setMenusError("Failed to load menu."))
        .finally(() => setMenusLoading(false));
    }

    setIsInitialized(true);
  }, []);

  const login = useCallback(({ userData, token: authToken, menus: menuList, menusError: menuErr }) => {
    setUser(userData);
    setToken(authToken);
    setMenus(Array.isArray(menuList) ? menuList : []);
    setMenusError(menuErr || null);
  }, []);

  const logout = useCallback(() => {
    serviceLogout();
    setUser(null);
    setToken(null);
    setMenus([]);
    setMenusError(null);
  }, []);

  const isAuthenticated = Boolean(user && token);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        menus,
        menusLoading,
        menusError,
        isAuthenticated,
        isInitialized,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
