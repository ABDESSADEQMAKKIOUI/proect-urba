import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, PackageSearch, Users, BoxSelect,
  Truck, Globe
} from 'lucide-react';

export default function Sidebar() {
  const navigate = useNavigate();

  return (
    <nav className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-mark">
          <div className="logo-icon">
            <Globe size={16} color="#3dffa0" />
          </div>
          Global<span className="accent">Trade</span>
        </div>
        <div className="logo-sub">Export Connect</div>
      </div>

      <div style={{ marginBottom: 24 }}>
        <div className="nav-section-label" style={{ marginBottom: 8 }}>Navigation</div>

        <NavLink to="/dashboard" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <LayoutDashboard size={16} className="nav-icon" />
          Tableau de bord
        </NavLink>

        <NavLink to="/demands" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <PackageSearch size={16} className="nav-icon" />
          Demandes Export
        </NavLink>

        <NavLink to="/clients" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Users size={16} className="nav-icon" />
          Clients (Importateurs)
        </NavLink>

        <NavLink to="/products" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <BoxSelect size={16} className="nav-icon" />
          Catalogue Produits
        </NavLink>
      </div>

      <div>
        <div className="nav-section-label" style={{ marginBottom: 8 }}>Intégration SOA</div>
        <div className="nav-item" style={{ cursor: 'default', opacity: 0.5 }}>
          <Truck size={16} className="nav-icon" />
          Service Logistique
          <span className="tag" style={{ marginLeft: 'auto', fontSize: 10 }}>Externe</span>
        </div>
      </div>

      <div className="sidebar-footer">
        <div className="user-badge">
          <div className="user-avatar">SC</div>
          <div className="user-info">
            <div className="user-name">Service Commercial</div>
            <div className="user-role">Exportateur</div>
          </div>
        </div>
      </div>
    </nav>
  );
}
