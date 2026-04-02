import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { useAuth, ROLES } from './AuthContext';

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const { user } = useAuth();
  const [demands, setDemands] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const fetchDemands =
        user.role === ROLES.CLIENT      ? api.getMyDemands() :
        user.role === ROLES.TRANSITAIRE ? api.getTransitaireDemands() :
                                          api.getDemands();

      const [prods, dems] = await Promise.all([api.getProducts(), fetchDemands]);
      setProducts(prods || []);
      setDemands(dems || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { loadData(); }, [loadData]);

  // ── ÉTAPE 1 ─────────────────────────────────────────────────────────────────
  const clientSubmitDemand = async (formData, userObj) => {
    const demand = await api.createDemand({
      productId: parseInt(formData.productId),
      quantity: parseFloat(formData.quantity),
      destination: formData.destination,
      notes: formData.notes || '',
      clientEmail: userObj.email,
      clientName: userObj.name,
      clientCompany: userObj.company,
      clientCountry: formData.clientCountry || 'Germany',
    });
    setDemands(prev => [demand, ...prev]);
    return demand;
  };

  // ── ÉTAPE 2 ─────────────────────────────────────────────────────────────────
  const exportateurVerifyAndCallSOA = async (id) => {
    const updated = await api.verifyStock(id);
    setDemands(prev => prev.map(d => d.id === id ? updated : d));
  };

  // ── ÉTAPE 3 ─────────────────────────────────────────────────────────────────
  const transitaireSubmitFreight = async (id, freightPrice) => {
    const updated = await api.submitFreight(id, parseFloat(freightPrice));
    setDemands(prev => prev.map(d => d.id === id ? updated : d));
  };

  // ── ÉTAPE 4 ─────────────────────────────────────────────────────────────────
  const exportateurSendOffer = async (id) => {
    const updated = await api.sendOffer(id);
    setDemands(prev => prev.map(d => d.id === id ? updated : d));
  };

  // ── ÉTAPE 5 ─────────────────────────────────────────────────────────────────
  const clientConfirmOrder = async (id) => {
    const updated = await api.confirmOrder(id);
    setDemands(prev => prev.map(d => d.id === id ? updated : d));
  };

  // ── ÉTAPE 6 ─────────────────────────────────────────────────────────────────
  const exportateurShip = async (id) => {
    const updated = await api.shipOrder(id);
    setDemands(prev => prev.map(d => d.id === id ? updated : d));
  };

  return (
    <DataContext.Provider value={{
      demands,
      products,
      loading,
      error,
      refresh: loadData,
      clientSubmitDemand,
      exportateurVerifyAndCallSOA,
      transitaireSubmitFreight,
      exportateurSendOffer,
      clientConfirmOrder,
      exportateurShip,
    }}>
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);
