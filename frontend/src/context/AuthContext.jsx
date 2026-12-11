import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { decodeJwt, isTokenExpired } from '../utils/jwt';

const TOKEN_KEY = 'nutrify_token';
const AuthContext = createContext(null);

function readStoredAuth() {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) {
    return { token: null, user: null };
  }
  const decoded = decodeJwt(token);
  if (!decoded || !decoded.id || isTokenExpired(decoded)) {
    localStorage.removeItem(TOKEN_KEY);
    return { token: null, user: null };
  }
  return { token, user: decoded };
}

export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState(() => readStoredAuth());

  const loginWithToken = useCallback((token) => {
    const decoded = decodeJwt(token);
    if (!decoded || !decoded.id) {
      throw new Error('Invalid authentication token received from server.');
    }
    localStorage.setItem(TOKEN_KEY, token);
    setAuthState({ token, user: decoded });
    return decoded;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setAuthState({ token: null, user: null });
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      logout();
    };

    window.addEventListener('nutrify:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('nutrify:unauthorized', handleUnauthorized);
    };
  }, [logout]);

  const value = {
    token: authState.token,
    user: authState.user,
    isAuthenticated: Boolean(authState.token && authState.user),
    isAdmin: authState.user?.role === 'admin',
    loginWithToken,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}

