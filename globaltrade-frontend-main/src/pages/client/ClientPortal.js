import React, { useState } from 'react';
import { Globe, LogOut, LayoutDashboard, Plus, PackageSearch, CheckCircle, ChevronDown, ChevronUp, Clock, Truck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { StatusBadge, WorkflowTimeline } from '../../components/WorkflowTimeline';

const fmt = n => n != null
  ? new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'EUR' }).format(n) : '—';

function Sidebar({ active, setActive }) {
  const { user, logout } = useAuth();
  return (
    <nav className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-mark">
          <div className="logo-icon" style={{ background: 'var(--info-dim)', border: '1px solid rgba(77,159,255,0.3)' }}>
            <Globe size={16} color="#4d9fff" />
          </div>
          Global<span style={{ color: 'var(--info)' }}>Trade</span>
        </div>
        <div className="logo-sub">Portail Client</div>
      </div>
      <div style={{ flex: 1 }}>
        <div className="nav-section-label" style={{ marginBottom: 8 }}>Navigation</div>
        {[
          { key: 'dashboard', icon: <LayoutDashboard size={16} />, label: 'Tableau de bord' },
          { key: 'new',       icon: <Plus size={16} />,            label: 'Nouvelle demande de cotation' },
          { key: 'orders',    icon: <PackageSearch size={16} />,   label: 'Mes demandes' },
        ].map(item => (
          <div key={item.key} className={`nav-item ${active === item.key ? 'active' : ''}`} onClick={() => setActive(item.key)}>
            <span className="nav-icon">{item.icon}</span> {item.label}
          </div>
        ))}
      </div>
      <div className="sidebar-footer">
        <div className="user-badge" style={{ marginBottom: 12 }}>
          <div className="user-avatar" style={{ background: 'var(--info-dim)', color: 'var(--info)' }}>{user?.avatar}</div>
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
  );
}

function Dashboard({ myDemands, setActive }) {
  const toConfirm = myDemands.filter(d => d.status === 'Offre envoyée');
  const shipped   = myDemands.filter(d => d.status === 'Expédié').length;
  const totalSpend = myDemands.filter(d => d.status === 'Expédié' && d.totalOffer).reduce((s, d) => s + d.totalOffer, 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Bonjour 👋</h1>
          <p className="page-subtitle">Suivez vos demandes de cotation en temps réel</p>
        </div>
        <button className="btn btn-primary" onClick={() => setActive('new')}>
          <Plus size={15} /> Demande de cotation
        </button>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
        <div className="stat-card" style={{ '--card-glow': 'rgba(77,159,255,0.12)' }}>
          <div className="stat-label">Demandes en cours</div>
          <div className="stat-value">{myDemands.filter(d => d.status !== 'Expédié').length}</div>
          <div className="stat-delta">En traitement</div>
        </div>
        <div className="stat-card" style={{ '--card-glow': 'rgba(61,255,160,0.12)' }}>
          <div className="stat-label">Offres à confirmer</div>
          <div className="stat-value" style={{ color: toConfirm.length > 0 ? 'var(--accent)' : undefined }}>{toConfirm.length}</div>
          <div className="stat-delta positive">{toConfirm.length > 0 ? '⚡ Action requise' : 'Aucune'}</div>
        </div>
        <div className="stat-card" style={{ '--card-glow': 'rgba(167,139,250,0.12)' }}>
          <div className="stat-label">Commandes expédiées</div>
          <div className="stat-value">{shipped}</div>
          <div className="stat-delta">Volume: {fmt(totalSpend)}</div>
        </div>
      </div>

      {/* Offres à confirmer — action cards */}
      {toConfirm.map(d => (
        <div key={d.id} style={{ background: 'linear-gradient(135deg,rgba(61,255,160,0.05),rgba(77,159,255,0.05))', border: '1px solid rgba(61,255,160,0.25)', borderRadius: 'var(--radius)', padding: '18px 24px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 16 }}>
          <CheckCircle size={22} color="var(--accent)" style={{ flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15 }}>Offre reçue — {d.reference}</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>{d.product?.name} × {d.quantity} {d.product?.unit} → {d.destination}</div>
          </div>
          <div style={{ textAlign: 'right', marginRight: 12 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22, color: 'var(--accent)' }}>{fmt(d.totalOffer)}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>dont fret {fmt(d.transport)}</div>
          </div>
          <button className="btn btn-primary" onClick={() => setActive('orders')}>Voir & Confirmer</button>
        </div>
      ))}

      <div className="table-wrap">
        <div className="table-header">
          <div className="table-title">Mes demandes récentes</div>
          <button className="btn btn-secondary btn-sm" onClick={() => setActive('orders')}>Tout voir →</button>
        </div>
        <table>
          <thead><tr><th>Référence</th><th>Produit</th><th>Destination</th><th>Statut</th><th>Offre finale</th></tr></thead>
          <tbody>
            {myDemands.length === 0 && (
              <tr><td colSpan={5}><div className="empty-state"><div className="empty-icon">🌍</div><h3>Aucune demande</h3><p>Créez votre première demande de cotation.</p></div></td></tr>
            )}
            {myDemands.slice(0, 5).map(d => (
              <tr key={d.id}>
                <td className="td-ref">{d.reference}</td>
                <td>{d.product?.name}<div className="td-muted">{d.quantity} {d.product?.unit}</div></td>
                <td className="td-muted">{d.destination}</td>
                <td><StatusBadge status={d.status} /></td>
                <td className="td-amount">{fmt(d.totalOffer)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function NewDemandForm({ onDone }) {
  const { products, clientSubmitDemand } = useData();
  const { user } = useAuth();
  const [form, setForm] = useState({ productId: '', quantity: '', destination: '', notes: '' });
  const [done, setDone] = useState(false);
  const set = f => e => setForm(p => ({ ...p, [f]: e.target.value }));
  const selected = products.find(p => p.id === parseInt(form.productId));
  // NOTE: calcul temporaire frontend — sera backend
  const estCost = selected && form.quantity ? selected.pricePerUnit * parseFloat(form.quantity) : null;

  const handleSubmit = e => {
    e.preventDefault();
    clientSubmitDemand(form, user);
    setDone(true);
    setTimeout(onDone, 1400);
  };

  if (done) return (
    <div style={{ textAlign: 'center', padding: '80px 0' }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800 }}>Demande de cotation envoyée !</h2>
      <p style={{ color: 'var(--text-muted)', marginTop: 8 }}>L'exportateur va traiter votre demande.</p>
    </div>
  );

  return (
    <div style={{ maxWidth: 680 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Nouvelle demande de cotation</h1>
          <p className="page-subtitle">Soumettez votre besoin — vous recevrez une offre de prix complète</p>
        </div>
      </div>
      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Produit *</label>
              <select value={form.productId} onChange={set('productId')} required>
                <option value="">Sélectionner un produit...</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.unit})</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Quantité *</label>
              <input type="number" min="1" placeholder="ex: 500" value={form.quantity} onChange={set('quantity')} required />
              {selected && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Prix unitaire indicatif : {fmt(selected.pricePerUnit)} / {selected.unit}</div>}
            </div>
            <div className="form-group full">
              <label>Destination *</label>
              <input type="text" placeholder="ex: Hamburg, Germany" value={form.destination} onChange={set('destination')} required />
            </div>
            <div className="form-group full">
              <label>Notes / Délais souhaités</label>
              <textarea placeholder="Informations complémentaires, délais, conditions particulières..." value={form.notes} onChange={set('notes')} />
            </div>
          </div>

          {estCost != null && (
            <div className="cost-preview" style={{ marginTop: 16 }}>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: 10 }}>
                Estimation (calcul définitif par le backend)
              </div>
              <div className="cost-row"><span>Marchandise estimée</span><span>{fmt(estCost)}</span></div>
              <div className="cost-row"><span>Fret logistique</span><span style={{ color: 'var(--text-faint)' }}>— calculé par le transitaire</span></div>
              <div className="cost-row total"><span>Offre totale</span><span>À recevoir</span></div>
            </div>
          )}

          <div className="form-footer">
            <button type="button" className="btn btn-secondary" onClick={onDone}>Annuler</button>
            <button type="submit" className="btn btn-primary">Soumettre la demande de cotation →</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function MyDemands({ myDemands }) {
  const { clientConfirmOrder } = useData();
  const [expanded, setExpanded] = useState(null);
  const [toast, setToast] = useState(null);

  const handleConfirm = id => {
    clientConfirmOrder(id);
    setToast('✓ Commande confirmée ! L\'exportateur va procéder à l\'expédition.');
    setTimeout(() => setToast(null), 4000);
  };

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Mes demandes</h1><p className="page-subtitle">Suivi de vos demandes de cotation et commandes</p></div>
      </div>

      {myDemands.length === 0 && (
        <div className="table-wrap"><div className="empty-state"><div className="empty-icon">📦</div><h3>Aucune demande</h3></div></div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {myDemands.map(d => (
          <div key={d.id} style={{ background: 'var(--bg-2)', border: `1px solid ${d.status === 'Offre envoyée' ? 'rgba(61,255,160,0.25)' : 'var(--border)'}`, borderRadius: 'var(--radius)', overflow: 'hidden' }}>
            <div style={{ padding: '16px 24px', display: 'flex', alignItems: 'center', gap: 14, cursor: 'pointer' }} onClick={() => setExpanded(expanded === d.id ? null : d.id)}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                  <span className="td-ref">{d.reference}</span>
                  <StatusBadge status={d.status} />
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{d.product?.name} × {d.quantity} {d.product?.unit} → {d.destination}</div>
              </div>
              <div style={{ textAlign: 'right', marginRight: 8 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18, color: d.totalOffer ? 'var(--accent)' : 'var(--text-faint)' }}>{fmt(d.totalOffer)}</div>
                <div style={{ fontSize: 11, color: 'var(--text-faint)' }}>{d.createdAt}</div>
              </div>
              {expanded === d.id ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
            </div>

            {expanded === d.id && (
              <div style={{ borderTop: '1px solid var(--border)', padding: '20px 24px' }}>
                <WorkflowTimeline demand={d} />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginTop: 20 }}>
                  <div>
                    <div className="nav-section-label" style={{ marginBottom: 10 }}>Détail financier</div>
                    <div style={{ fontSize: 13, display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div className="flex-between"><span style={{ color: 'var(--text-muted)' }}>Marchandise</span><span>{fmt(d.merchandiseCost)}</span></div>
                      <div className="flex-between"><span style={{ color: 'var(--text-muted)' }}>Fret logistique</span><span style={{ color: d.transport ? 'var(--warn)' : 'var(--text-faint)' }}>{d.transport ? fmt(d.transport) : 'En attente'}</span></div>
                      <div className="flex-between" style={{ fontWeight: 700, borderTop: '1px solid var(--border)', paddingTop: 8 }}>
                        <span>Offre totale</span>
                        <span style={{ color: 'var(--accent)', fontFamily: 'var(--font-display)', fontSize: 16 }}>{fmt(d.totalOffer)}</span>
                      </div>
                    </div>
                    {d.notes && <div style={{ marginTop: 12, fontSize: 13, color: 'var(--text-muted)', fontStyle: 'italic' }}>Note: {d.notes}</div>}
                  </div>
                  <div>
                    <div className="nav-section-label" style={{ marginBottom: 10 }}>Statut</div>
                    {d.status === 'En attente'        && <div style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', gap: 8 }}><Clock size={14} /> En attente de traitement par l'exportateur</div>}
                    {d.status === 'Stock vérifié'     && <div style={{ fontSize: 13, color: 'var(--info)', display: 'flex', gap: 8 }}><CheckCircle size={14} /> Stock confirmé — cotation fret en cours</div>}
                    {d.status === 'Cotation demandée' && <div style={{ fontSize: 13, color: 'var(--warn)', display: 'flex', gap: 8 }}><Clock size={14} /> Tarif de transport en cours de calcul</div>}
                    {d.status === 'Cotation reçue'    && <div style={{ fontSize: 13, color: 'var(--warn)', display: 'flex', gap: 8 }}><Clock size={14} /> Fret reçu — offre en cours de finalisation</div>}
                    {d.status === 'Offre envoyée' && (
                      <div>
                        <div style={{ fontSize: 13, color: 'var(--accent)', marginBottom: 14, display: 'flex', gap: 8 }}><CheckCircle size={14} /> Offre reçue — confirmez pour passer commande</div>
                        <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => handleConfirm(d.id)}>
                          <CheckCircle size={14} /> Confirmer la commande
                        </button>
                      </div>
                    )}
                    {d.status === 'Commande confirmée' && <div style={{ fontSize: 13, color: 'var(--accent)', display: 'flex', gap: 8 }}><CheckCircle size={14} /> Commande confirmée — expédition en préparation</div>}
                    {d.status === 'Expédié'            && <div style={{ fontSize: 13, color: '#a78bfa', display: 'flex', gap: 8 }}><Truck size={14} /> En transit vers {d.destination}</div>}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
      {toast && <div className="toast"><CheckCircle size={15} />{toast}</div>}
    </div>
  );
}

export default function ClientPortal() {
  const [active, setActive] = useState('dashboard');
  const { demands } = useData();
  const { user } = useAuth();
  const myDemands = demands.filter(d => d?.clientEmail === user?.email);

  return (
    <div className="app-shell">
      <Sidebar active={active} setActive={setActive} />
      <main className="main-content">
        {active === 'dashboard' && <Dashboard myDemands={myDemands} setActive={setActive} />}
        {active === 'new'       && <NewDemandForm onDone={() => setActive('orders')} />}
        {active === 'orders'    && <MyDemands myDemands={myDemands} />}
      </main>
    </div>
  );
}
