import { createContext, useContext } from 'react';

export const AuthContext = createContext(null);

// useAuth: read the logged-in user plus login and logout from any component.
export function useAuth() {
  return useContext(AuthContext);
}