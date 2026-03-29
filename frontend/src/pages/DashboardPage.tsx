import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../store/store';
import type { Order } from '../types';
import { getOrders } from '../services/orderService';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';

export default function DashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useSelector((s: RootState) => s.auth);
  const navigate = useNavigate();
  const isAdmin = user?.roles?.includes('Admin');

  useEffect(() => {
    getOrders()
      .then(setOrders)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = {
    total:     orders.length,
    draft:     orders.filter(o => o.status === 'Draft').length,
    active:    orders.filter(o => ['Validated', 'InProgress'].includes(o.status)).length,
    shipped:   orders.filter(o => o.status === 'Shipped').length,
    cancelled: orders.filter(o => o.status === 'Cancelled').length,
    revenue:   orders
      .filter(o => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + (o.sellingPrice ?? 0), 0),
  };

  const recent = [...orders]
    .sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime())
    .slice(0, 5);

  const StatCard = ({
    label, value, sub, color,
  }: { label: string; value: string | number; sub?: string; color: string }) => (
    <div style={{
      background: 'white', borderRadius: 12, padding: 20,
      boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
      borderLeft: `4px solid ${color}`,
    }}>
      <div style={{ fontSize: 28, fontWeight: 700, color }}>{value}</div>
      <div style={{ fontSize: 13, color: '#475569', marginTop: 4 }}>{label}</div>
      {sub && <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>{sub}</div>}
    </div>
  );

  return (
    <Layout>
      <div style={{ padding: 32 }}>
        {/* Page header */}
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#0f172a' }}>Tableau de bord</h1>
          <p style={{ color: '#64748b', fontSize: 14, marginTop: 4 }}>
            Bienvenue, {user?.email} — {isAdmin ? 'Administrateur' : 'Exportateur'}
          </p>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 60, color: '#94a3b8' }}>
            <div className="spinner spinner-lg" style={{ margin: '0 auto 12px' }} />
            <p>Chargement...</p>
          </div>
        ) : (
          <>
            {/* Stat cards */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 16,
              marginBottom: 28,
            }}>
              <StatCard label="Total commandes" value={stats.total} color="#2563eb" />
              <StatCard label="Brouillons" value={stats.draft} color="#64748b" sub="En attente de validation" />
              <StatCard label="En traitement" value={stats.active} color="#d97706" sub="Validées + En cours" />
              <StatCard label="Expédiées" value={stats.shipped} color="#16a34a" />
              {isAdmin && <StatCard label="Annulées" value={stats.cancelled} color="#dc2626" />}
              <StatCard
                label="CA total"
                value={`${stats.revenue.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €`}
                color="#7c3aed"
                sub="Commandes non annulées"
              />
            </div>

            {/* Recent orders */}
            <div style={{ background: 'white', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
              <div style={{
                padding: '16px 20px',
                borderBottom: '1px solid #f1f5f9',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <h2 style={{ fontSize: 15, fontWeight: 600, color: '#0f172a' }}>Commandes récentes</h2>
                <button
                  onClick={() => navigate('/orders')}
                  style={{ background: 'none', border: 'none', color: '#2563eb', fontSize: 13, fontWeight: 500, cursor: 'pointer' }}
                >
                  Voir tout →
                </button>
              </div>

              {recent.length === 0 ? (
                <div style={{ padding: 40, textAlign: 'center', color: '#94a3b8' }}>
                  Aucune commande pour le moment.
                </div>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#f8fafc' }}>
                      {['Référence', 'Client', 'Statut', 'Montant', 'Date'].map(h => (
                        <th key={h} style={{
                          padding: '10px 16px', textAlign: 'left',
                          fontSize: 12, fontWeight: 600, color: '#64748b',
                          textTransform: 'uppercase', letterSpacing: '0.5px',
                        }}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {recent.map(order => (
                      <tr
                        key={order.id}
                        onClick={() => navigate(`/orders/${order.id}`)}
                        style={{ borderTop: '1px solid #f1f5f9', cursor: 'pointer' }}
                        onMouseEnter={e => (e.currentTarget.style.background = '#f8fafc')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                      >
                        <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 600, color: '#2563eb' }}>
                          {order.reference}
                        </td>
                        <td style={{ padding: '12px 16px', fontSize: 13, color: '#475569' }}>
                          {order.clientEmail}
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <StatusBadge status={order.status} />
                        </td>
                        <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 600, color: '#0f172a' }}>
                          {(order.sellingPrice ?? 0).toLocaleString('fr-FR', { minimumFractionDigits: 2 })} {order.currency}
                        </td>
                        <td style={{ padding: '12px 16px', fontSize: 13, color: '#64748b' }}>
                          {new Date(order.orderDate).toLocaleDateString('fr-FR')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
