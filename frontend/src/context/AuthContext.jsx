import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import api from '../api/client.js';

// Same key that Judy's api/client.js reads.
const TOKEN_KEY = 'token';
const AuthContext = createContext(null);

// readUser: decode the stored token and return { id, role, exp },
// or null if there is no token, it is broken, or it has expired.
function readUser() {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return null;
  try {
    const payload = jwtDecode(token);
    if (payload.exp * 1000 <= Date.now()) {
      localStorage.removeItem(TOKEN_KEY);
      return null;
    }
    return { id: payload.id, role: payload.role, exp: payload.exp };
  } catch {
    localStorage.removeItem(TOKEN_KEY);
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser);

  // logout: forget the token and the user.
  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  // login: call the API, store the token, update the user.
  const login = useCallback(async (identifier, password) => {
    const { data } = await api.post('/auth/login', { identifier, password });
    localStorage.setItem(TOKEN_KEY, data.token);
    setUser(readUser());
    return data.user;
  }, []);

  // Log out automatically at the moment the token expires.
  useEffect(() => {
    if (!user) return undefined;
    const msLeft = user.exp * 1000 - Date.now();
    const timer = setTimeout(logout, Math.max(msLeft, 0));
    return () => clearTimeout(timer);
  }, [user, logout]);

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}