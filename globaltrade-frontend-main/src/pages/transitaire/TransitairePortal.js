import React, { useState } from 'react';
import { LogOut, LayoutDashboard, Truck, CheckCircle, Clock, Send, ChevronDown, ChevronUp } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { StatusBadge, WorkflowTimeline } from '../../components/WorkflowTimeline';

const fmt = n => n != null ? new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'EUR' }).format(n) : '—';

function Sidebar({ active, setActive }) {
  const { user, logout } = useAuth();
  const { demands } = useData();
  const pending = demands.filter(d => d.status === 'Cotation demandée').length;

  return (
    <nav className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-mark">
          <div className="logo-icon" style={{ background: 'var(--warn-dim)', border: '1px solid rgba(255,184,77,0.3)' }}>
            <Truck size={16} color="#ffb84d" />
          </div>
          Global<span style={{ color: 'var(--warn)' }}>Trade</span>
        </div>
        <div className="logo-sub">Portail Transitaire</div>
      </div>
      <div style={{ flex: 1 }}>
        <div className="nav-section-label" style={{ marginBottom: 8 }}>Navigation</div>
        {[
          { key: 'dashboard', icon: <LayoutDashboard size={16} />, label: 'Tableau de bord',         badge: 0       },
          { key: 'requests',  icon: <Truck size={16} />,           label: 'Demandes de tarif', badge: pending },
          { key: 'history',   icon: <CheckCircle size={16} />,     label: 'Historique',               badge: 0       },
        ].map(item => (
          <div key={item.key} className={`nav-item ${active === item.key ? 'active' : ''}`} onClick={() => setActive(item.key)}>
            <span className="nav-icon">{item.icon}</span>
            {item.label}
            {item.badge > 0 && (
              <span style={{ marginLeft: 'auto', background: 'var(--warn)', color: '#0b0e14', borderRadius: 10, fontSize: 11, fontWeight: 800, padding: '1px 7px' }}>{item.badge}</span>
            )}
          </div>
        ))}
      </div>
      <div className="sidebar-footer">
        <div className="user-badge" style={{ marginBottom: 12 }}>
          <div className="user-avatar" style={{ background: 'var(--warn-dim)', color: 'var(--warn)' }}>{user?.avatar}</div>
          <div className="user-info"><div className="user-name">{user?.name}</div><div className="user-role">{user?.company}</div></div>
        </div>
        <button onClick={logout} className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center', fontSize: 13 }}>
          <LogOut size={14} /> Déconnexion
        </button>
      </div>
    </nav>
  );
}

function Dashboard({ onNavigate }) {
  const { demands } = useData();
  const pending   = demands.filter(d => d.status === 'Cotation demandée').length;
  const submitted = demands.filter(d => d.transport && d.status !== 'Cotation demandée').length;
  const totalFret = demands.filter(d => d.transport).reduce((s, d) => s + d.transport, 0);

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Tableau de bord</h1><p className="page-subtitle">Gérez les demandes de cotation fret reçues via SOA</p></div>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
        <div className="stat-card" style={{ '--card-glow': 'rgba(255,184,77,0.15)' }}>
          <div className="stat-label">Demandes en attente</div>
          <div className="stat-value" style={{ color: pending > 0 ? 'var(--warn)' : undefined }}>{pending}</div>
          <div className="stat-delta" style={{ color: pending > 0 ? 'var(--warn)' : undefined }}>{pending > 0 ? '⚠ Action requise' : 'À jour'}</div>
        </div>
        <div className="stat-card" style={{ '--card-glow': 'rgba(61,255,160,0.12)' }}>
          <div className="stat-label">Cotations soumises</div>
          <div className="stat-value">{submitted}</div>
          <div className="stat-delta positive">Réponses envoyées</div>
        </div>
        <div className="stat-card" style={{ '--card-glow': 'rgba(167,139,250,0.12)' }}>
          <div className="stat-label">Volume fret total</div>
          <div className="stat-value" style={{ fontSize: 20, paddingTop: 6 }}>{fmt(totalFret)}</div>
          <div className="stat-delta positive">Toutes cotations</div>
        </div>
      </div>

      {pending > 0 && (
        <div style={{ background: 'rgba(255,184,77,0.06)', border: '1px solid rgba(255,184,77,0.25)', borderRadius: 'var(--radius)', padding: '16px 20px', marginBottom: 28, display: 'flex', alignItems: 'center', gap: 14 }}>
          <Clock size={20} color="var(--warn)" style={{ flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14 }}>
              {pending} demande{pending > 1 ? 's' : ''} de tarif en attente de votre réponse
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>
              L'exportateur attend votre tarif pour finaliser l'offre au client.
            </div>
          </div>
          <button className="btn btn-warn" onClick={() => onNavigate('requests')}>Répondre <Send size={13} /></button>
        </div>
      )}

      <div className="table-wrap">
        <div className="table-header"><div className="table-title">Activité récente</div></div>
        <table>
          <thead><tr><th>Référence</th><th>Produit</th><th>Qté</th><th>Destination</th><th>Statut</th><th>Fret soumis</th></tr></thead>
          <tbody>
            {demands.map(d => (
              <tr key={d.id}>
                <td className="td-ref">{d.reference}</td>
                <td>{d.product?.name}</td>
                <td className="td-muted">{d.quantity} {d.product?.unit}</td>
                <td className="td-muted">{d.destination}</td>
                <td><StatusBadge status={d.status} /></td>
                <td className="td-amount" style={{ color: 'var(--warn)' }}>{d.transport ? fmt(d.transport) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Requests() {
  const { demands, transitaireSubmitFreight } = useData();
  const pending = demands.filter(d => d.status === 'Cotation demandée');
  const [calculated, setCalculated] = useState({}); // { [id]: price }
  const [expanded, setExpanded] = useState(null);
  const [loading, setLoading] = useState(null);
  const [toast, setToast] = useState(null);

  // Simule le calcul automatique du backend
  // TODO: remplacer par appel API backend ASP.NET
  const simulateCalculation = (demand) => {
    const baseRate = 0.08; // 8% de la valeur marchandise
    const distanceRate = demand.destination.includes('DE') ? 1.0
      : demand.destination.includes('FR') ? 1.2
      : demand.destination.includes('JP') ? 3.5
      : demand.destination.includes('US') ? 2.8 : 1.5;
    const calculated = Math.round(demand.merchandiseCost * baseRate * distanceRate * 100) / 100;
    return Math.max(calculated, 500); // minimum 500€
  };

  const handleCalculate = async id => {
    setLoading(id);
    await new Promise(r => setTimeout(r, 1500)); // simule appel backend
    const demand = demands.find(d => d.id === id);
    const price = simulateCalculation(demand);
    setCalculated(prev => ({ ...prev, [id]: price }));
    setLoading(null);
  };

  const handleSubmit = async id => {
    const price = calculated[id];
    if (!price) return;
    setLoading(`submit-${id}`);
    await new Promise(r => setTimeout(r, 600));
    transitaireSubmitFreight(id, price);
    setLoading(null);
    setToast('✓ Tarif de transport envoyé à l\'exportateur');
    setTimeout(() => setToast(null), 3500);
  };

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Demandes de tarif de transport</h1><p className="page-subtitle">Tarifs de transport demandés par l'exportateur</p></div>
        <div style={{ padding: '8px 16px', background: 'var(--warn-dim)', border: '1px solid rgba(255,184,77,0.3)', borderRadius: 8, fontSize: 13, color: 'var(--warn)', fontWeight: 700 }}>
          {pending.length} en attente
        </div>
      </div>

      {pending.length === 0 ? (
        <div className="table-wrap"><div className="empty-state" style={{ padding: '80px 24px' }}><div className="empty-icon">✅</div><h3>Toutes les cotations sont soumises</h3><p>Aucune demande en attente.</p></div></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {pending.map(d => (
            <div key={d.id} style={{ background: 'var(--bg-2)', border: '1px solid rgba(255,184,77,0.25)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
              <div style={{ padding: '16px 24px', background: 'rgba(255,184,77,0.04)', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 14, cursor: 'pointer' }} onClick={() => setExpanded(expanded === d.id ? null : d.id)}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, color: 'var(--warn)', marginBottom: 3 }}>{d.reference}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{d.product?.name} × {d.quantity} {d.product?.unit} → {d.destination}</div>
                </div>
                <StatusBadge status={d.status} />
                {expanded === d.id ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
              </div>

              {expanded === d.id && (
                <div style={{ padding: '20px 24px' }}>
                  <WorkflowTimeline demand={d} />
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginTop: 20 }}>
                    <div>
                      <div className="nav-section-label" style={{ marginBottom: 10 }}>Détails de l'expédition</div>
                      <div style={{ fontSize: 13, display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <div className="flex-between"><span style={{ color: 'var(--text-muted)' }}>Produit</span><span>{d.product?.name}</span></div>
                        <div className="flex-between"><span style={{ color: 'var(--text-muted)' }}>Quantité</span><span>{d.quantity} {d.product?.unit}</span></div>
                        <div className="flex-between"><span style={{ color: 'var(--text-muted)' }}>Destination</span><span>{d.destination}</span></div>
                        <div className="flex-between"><span style={{ color: 'var(--text-muted)' }}>Client final</span><span>{d.clientName}</span></div>
                        <div className="flex-between"><span style={{ color: 'var(--text-muted)' }}>Valeur marchandise</span><span style={{ color: 'var(--accent)', fontWeight: 700 }}>{fmt(d.merchandiseCost)}</span></div>
                      </div>
                      {d.notes && <div style={{ marginTop: 10, fontSize: 12, color: 'var(--text-muted)', fontStyle: 'italic' }}>Note: {d.notes}</div>}
                    </div>
                    <div>
                      <div className="nav-section-label" style={{ marginBottom: 10 }}>Tarif de transport</div>
                      <div style={{ fontSize: 12, color: 'var(--text-faint)', marginBottom: 14 }}>
                        Le tarif est calculé automatiquement par le système selon le produit, la quantité et la destination.
                      </div>

                      {!calculated[d.id] && (
                        <button
                          className={`btn btn-warn ${loading === d.id ? 'soa-loading' : ''}`}
                          style={{ width: '100%', justifyContent: 'center', marginBottom: 10 }}
                          onClick={() => handleCalculate(d.id)}
                          disabled={loading === d.id}
                        >
                          <Send size={14} /> {loading === d.id ? 'Calcul en cours...' : 'Calculer le tarif'}
                        </button>
                      )}

                      {calculated[d.id] && (
                        <div>
                          <div style={{ background: 'var(--bg-3)', border: '1px solid rgba(255,184,77,0.2)', borderRadius: 8, padding: '14px 16px', marginBottom: 14 }}>
                            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: 8 }}>Tarif calculé</div>
                            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 24, color: 'var(--warn)' }}>{fmt(calculated[d.id])}</div>
                            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                              Offre totale client : <strong style={{ color: 'var(--accent)' }}>{fmt(d.merchandiseCost + calculated[d.id])}</strong>
                            </div>
                          </div>
                          <button
                            className={`btn btn-success ${loading === `submit-${d.id}` ? 'soa-loading' : ''}`}
                            style={{ width: '100%', justifyContent: 'center' }}
                            onClick={() => handleSubmit(d.id)}
                            disabled={loading === `submit-${d.id}`}
                          >
                            <Send size={14} /> {loading === `submit-${d.id}` ? 'Envoi...' : 'Envoyer le tarif à l\'exportateur'}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {toast && <div className="toast"><CheckCircle size={15} />{toast}</div>}
    </div>
  );
}

function History() {
  const { demands } = useData();
  const done = demands.filter(d => d.transport);

  return (
    <div>
      <div className="page-header"><div><h1 className="page-title">Historique</h1><p className="page-subtitle">Toutes vos cotations fret soumises</p></div></div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Référence</th><th>Produit</th><th>Destination</th><th>Fret soumis</th><th>Statut dossier</th></tr></thead>
          <tbody>
            {done.length === 0 && <tr><td colSpan={5}><div className="empty-state"><div className="empty-icon">🚢</div><h3>Aucune cotation soumise</h3></div></td></tr>}
            {done.map(d => (
              <tr key={d.id}>
                <td className="td-ref">{d.reference}</td>
                <td>{d.product?.name}<div className="td-muted">{d.quantity} {d.product?.unit}</div></td>
                <td className="td-muted">{d.destination}</td>
                <td className="td-amount" style={{ color: 'var(--warn)' }}>{fmt(d.transport)}</td>
                <td><StatusBadge status={d.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function TransitairePortal() {
  const [active, setActive] = useState('dashboard');
  return (
    <div className="app-shell">
      <Sidebar active={active} setActive={setActive} />
      <main className="main-content">
        {active === 'dashboard' && <Dashboard onNavigate={setActive} />}
        {active === 'requests'  && <Requests />}
        {active === 'history'   && <History />}
      </main>
    </div>
  );
}
