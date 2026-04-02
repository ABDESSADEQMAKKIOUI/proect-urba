import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth, ROLES } from './context/AuthContext';
import { DataProvider } from './context/DataContext';

import Login from './pages/Login';

// Exportateur pages
import ExportateurLayout from './pages/exportateur/ExportateurLayout';
import ExportateurDashboard from './pages/exportateur/ExportateurDashboard';
import ExportateurDemands from './pages/exportateur/ExportateurDemands';
import NewDemand from './pages/NewDemand';
import Clients from './pages/Clients';
import Products from './pages/Products';

// Client portal
import ClientPortal from './pages/client/ClientPortal';

// Transitaire portal
import TransitairePortal from './pages/transitaire/TransitairePortal';

import './App.css';

function AppRoutes() {
  const { user } = useAuth();

  if (!user) return <Login />;

  if (user.role === ROLES.CLIENT) {
    return (
      <DataProvider>
        <ClientPortal />
      </DataProvider>
    );
  }

  if (user.role === ROLES.TRANSITAIRE) {
    return (
      <DataProvider>
        <TransitairePortal />
      </DataProvider>
    );
  }

  // Exportateur — utilise le BrowserRouter du parent, pas de Router imbriqué
  return (
    <DataProvider>
      <ExportateurLayout>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<ExportateurDashboard />} />
          <Route path="/demands" element={<ExportateurDemands />} />
          <Route path="/demands/new" element={<NewDemand />} />
          <Route path="/clients" element={<Clients />} />
          <Route path="/products" element={<Products />} />
        </Routes>
      </ExportateurLayout>
    </DataProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
