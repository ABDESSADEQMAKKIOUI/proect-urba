import React, { createContext, useContext, useState } from 'react';
import { api } from '../services/api';

export const ROLES = {
  EXPORTATEUR: 'exportateur',
  CLIENT: 'client',
  TRANSITAIRE: 'transitaire',
};

// Backend role → frontend role mapping
const ROLE_MAP = {
  Exporter:    ROLES.EXPORTATEUR,
  Client:      ROLES.CLIENT,
  Transitaire: ROLES.TRANSITAIRE,
  Admin:       ROLES.EXPORTATEUR,
};

// Demo accounts displayed on login page
export const MOCK_USERS = [
  {
    id: 1,
    name: 'Karim Bennani',
    email: 'karim@globalexport.ma',
    password: 'Export@123',
    role: ROLES.EXPORTATEUR,
    company: 'GlobalExport Maroc',
    avatar: 'KB',
  },
  {
    id: 2,
    name: 'Hans Müller',
    email: 'hans@meridian.de',
    password: 'Client@123',
    role: ROLES.CLIENT,
    company: 'Meridian Trade GmbH',
    avatar: 'HM',
  },
  {
    id: 3,
    name: 'Sophie Dupont',
    email: 'sophie@transitlog.fr',
    password: 'Transit@123',
    role: ROLES.TRANSITAIRE,
    company: 'TransitLog Europe',
    avatar: 'SD',
  },
];

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('gt_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const login = async (email, password) => {
    setLoading(true);
    setError('');
    try {
      const response = await api.login(email, password);
      localStorage.setItem('gt_token', response.token);

      const backendUser = response.user;
      const backendRole = backendUser?.roles?.[0] ?? '';
      const frontendRole = ROLE_MAP[backendRole] ?? ROLES.CLIENT;

      // Enrich display info from demo list when available
      const demo = MOCK_USERS.find(u => u.email === email);
      const userObj = {
        id: backendUser?.id,
        email: backendUser?.email ?? email,
        name: backendUser?.name || demo?.name || email,
        company: backendUser?.company || demo?.company || '',
        avatar: demo?.avatar || email.substring(0, 2).toUpperCase(),
        role: frontendRole,
      };

      localStorage.setItem('gt_user', JSON.stringify(userObj));
      setUser(userObj);
      return true;
    } catch (err) {
      setError(err.message || 'Email ou mot de passe incorrect.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('gt_token');
    localStorage.removeItem('gt_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, error, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
