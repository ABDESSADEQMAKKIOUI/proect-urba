import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, PackageSearch, LogOut, Globe } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function ExportateurLayout({ children }) {
  const { user, logout } = useAuth();

  return (
    <div className="app-shell">
      <nav className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-mark">
            <div className="logo-icon"><Globe size={16} color="#3dffa0" /></div>
            Global<span className="accent">Trade</span>
          </div>
          <div className="logo-sub">Portail Exportateur</div>
        </div>

        <div style={{ flex: 1 }}>
          <div className="nav-section-label" style={{ marginBottom: 8 }}>Navigation</div>
          <NavLink to="/dashboard" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <LayoutDashboard size={16} className="nav-icon" /> Tableau de bord
          </NavLink>
          <NavLink to="/demands" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <PackageSearch size={16} className="nav-icon" /> Demandes Export
          </NavLink>
        </div>

        <div className="sidebar-footer">
          <div className="user-badge" style={{ marginBottom: 12 }}>
            <div className="user-avatar" style={{ background: 'var(--accent-dim)', color: 'var(--accent)' }}>
              {user?.avatar}
            </div>
            <div className="user-info">
              <div className="user-name">{user?.name}</div>
              <div className="user-role">{user?.company}</div>
            </div>
          </div>
          <button onClick={logout} className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center', fontSize: 13 }}>
            <LogOut size={14} /> Déconnexion
          </button>
        </div>
      </nav>
      <main className="main-content">{children}</main>
    </div>
  );
}
