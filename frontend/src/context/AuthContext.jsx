import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    try {
      const stored = localStorage.getItem('auth');
      return stored ? JSON.parse(stored) : { customer: null, token: null, role: null };
    } catch {
      localStorage.removeItem('auth');
      return { customer: null, token: null, role: null };
    }
  });

  const login = (customer, token, role) => {
    // always store customer as a plain string
    const name = typeof customer === 'object' ? customer?.name : customer;
    const data = { customer: name, token, role };
    localStorage.setItem('auth', JSON.stringify(data));
    setAuth(data);
  };

  const logout = () => {
    localStorage.removeItem('auth');
    setAuth({ customer: null, token: null, role: null });
  };

  return (
    <AuthContext.Provider value={{ ...auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
