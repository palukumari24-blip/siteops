import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api/index.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const expire = () => setUser(null);
    window.addEventListener('unauthorized', expire);
    api.me()
      .then((data) => setUser(data.user))
      .catch(() => {})
      .finally(() => setLoading(false));
    return () => window.removeEventListener('unauthorized', expire);
  }, []);

  const login = async (values) => setUser((await api.login(values)).user);
  const logout = async () => {
    await api.logout();
    setUser(null);
  };
  const isStaff = user?.role === 'admin' || user?.role === 'manager';

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, isStaff }}>
      {children}
    </AuthContext.Provider>
  );
}