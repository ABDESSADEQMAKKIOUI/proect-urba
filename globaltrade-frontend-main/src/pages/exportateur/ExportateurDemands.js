import React, { useState } from 'react';
import { CheckCircle, ChevronDown, ChevronUp, Send, Truck, Package, Wifi } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { StatusBadge, WorkflowTimeline } from '../../components/WorkflowTimeline';

function ActionPanel({ d, onVerifyStock, onSendOffer, onShip, loading }) {
  const fmt = n => new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'EUR' }).format(n);
  const isLoading = loading === d.id;

  if (d.status === 'En attente') return (
    <div>
      <div className="soa-label" style={{ color: 'var(--danger)', marginBottom: 8 }}>
        <Package size={13} /> Action requise — Vérifier le stock
      </div>
      <div className="soa-desc">Nouvelle demande de cotation reçue du client. Vérifiez si le stock est suffisant pour honorer la commande.</div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14, fontSize: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-muted)' }}>
          <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'var(--bg)', border: '2px solid var(--border-strong)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, flexShrink: 0 }}>1</div>
          Vous confirmez que le stock est disponible
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-faint)' }}>
          <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'var(--bg)', border: '2px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, flexShrink: 0 }}>2</div>
          Le système envoie automatiquement la demande de tarif au transitaire
        </div>
      </div>

      <button className={`btn btn-secondary ${isLoading ? 'soa-loading' : ''}`} onClick={() => onVerifyStock(d.id)} disabled={isLoading} style={{ width: '100%', justifyContent: 'center' }}>
        <CheckCircle size={14} /> {isLoading ? 'Vérification en cours...' : 'Confirmer — Stock disponible'}
      </button>
    </div>
  );

  if (d.status === 'Stock vérifié' || d.status === 'Cotation demandée') return (
    <div>
      <div className="soa-label" style={{ marginBottom: 8 }}><Wifi size={13} /> Tarif de transport demandé</div>
      <div style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--warn)', animation: 'pulse-glow 1.5s infinite', flexShrink: 0 }} />
        En attente du prix de transport du transitaire...
      </div>
      <div style={{ fontSize: 11, color: 'var(--text-faint)' }}>Le transitaire calcule son tarif de transport</div>
    </div>
  );

  if (d.status === 'Cotation reçue') return (
    <div>
      <div className="soa-label" style={{ color: 'var(--accent)', marginBottom: 8 }}><CheckCircle size={13} /> Étape 2 — Fret reçu, envoyer l'offre au client</div>
      <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>
        Prix fret reçu du transitaire : <strong style={{ color: 'var(--warn)' }}>{fmt(d.transport)}</strong><br />
        Offre totale calculée : <strong style={{ color: 'var(--accent)' }}>{fmt(d.totalOffer)}</strong>
      </div>
      <button className="btn btn-success" onClick={() => onSendOffer(d.id)}>
        <Send size={14} /> Envoyer l'offre au client
      </button>
    </div>
  );

  if (d.status === 'Offre envoyée') return (
    <div style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', gap: 8 }}>
      <CheckCircle size={14} color="var(--accent)" /> Offre envoyée — en attente de confirmation du client
    </div>
  );

  if (d.status === 'Commande confirmée') return (
    <div>
      <div className="soa-label" style={{ color: '#a78bfa', marginBottom: 8 }}><Truck size={13} /> Étape 3 — Le client a confirmé, expédiez</div>
      <div className="soa-desc">La demande de cotation est devenue une commande ferme. Préparez et expédiez la marchandise.</div>
      <button className={`btn btn-primary ${isLoading ? 'soa-loading' : ''}`} onClick={() => onShip(d.id)} disabled={isLoading}>
        <Truck size={14} /> {isLoading ? 'Expédition...' : 'Marquer comme expédié'}
      </button>
    </div>
  );

  if (d.status === 'Expédié') return (
    <div style={{ fontSize: 13, color: '#a78bfa', display: 'flex', gap: 8 }}>
      <Truck size={14} /> Dossier clôturé — marchandise expédiée vers {d.destination}
    </div>
  );

  return null;
}

export default function ExportateurDemands() {
  const { demands, exportateurVerifyAndCallSOA, exportateurSendOffer, exportateurShip } = useData();
  const [filter, setFilter] = useState('Tous');
  const [expanded, setExpanded] = useState(null);
  const [loading, setLoading] = useState(null);
  const [toast, setToast] = useState(null);

  const filters = ['Tous', 'En attente', 'Cotation demandée', 'Cotation reçue', 'Offre envoyée', 'Commande confirmée', 'Expédié'];
  const filtered = filter === 'Tous' ? demands : demands.filter(d => d.status === filter);
  const fmt = n => n != null ? new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'EUR' }).format(n) : '—';

  const withDelay = async (fn, id, msg) => {
    setLoading(id);
    await new Promise(r => setTimeout(r, 1000));
    fn(id);
    setLoading(null);
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const needsAction = s => ['En attente', 'Cotation reçue', 'Commande confirmée'].includes(s);

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Gestion des dossiers</h1><p className="page-subtitle">Traitez les demandes de cotation client étape par étape</p></div>
      </div>

      <div className="filters-bar" style={{ flexWrap: 'wrap' }}>
        {filters.map(f => (
          <button key={f} className={`filter-chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f}{f !== 'Tous' && <span style={{ marginLeft: 4, opacity: 0.6 }}>({demands.filter(d => d.status === f).length})</span>}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filtered.length === 0 && <div className="table-wrap"><div className="empty-state"><div className="empty-icon">📦</div><h3>Aucun dossier</h3></div></div>}
        {filtered.map(d => (
          <div key={d.id} style={{ background: 'var(--bg-2)', border: `1px solid ${needsAction(d.status) ? 'rgba(255,184,77,0.25)' : 'var(--border)'}`, borderRadius: 'var(--radius)', overflow: 'hidden' }}>
            <div style={{ padding: '16px 24px', display: 'flex', alignItems: 'center', gap: 14, cursor: 'pointer' }} onClick={() => setExpanded(expanded === d.id ? null : d.id)}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                  <span className="td-ref">{d.reference}</span>
                  <StatusBadge status={d.status} />
                  {needsAction(d.status) && <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1, color: 'var(--warn)', textTransform: 'uppercase' }}>● Action requise</span>}
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  {d.clientName} · {d.product?.name} × {d.quantity} {d.product?.unit} → {d.destination}
                </div>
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
                      <div className="flex-between"><span style={{ color: 'var(--text-muted)' }}>Transport</span><span style={{ color: d.transport ? 'var(--warn)' : 'var(--text-faint)' }}>{d.transport ? fmt(d.transport) : 'En attente'}</span></div>
                      <div className="flex-between" style={{ fontWeight: 700, borderTop: '1px solid var(--border)', paddingTop: 8 }}>
                        <span>Offre totale</span><span style={{ color: 'var(--accent)', fontFamily: 'var(--font-display)', fontSize: 16 }}>{fmt(d.totalOffer)}</span>
                      </div>
                    </div>
                    {d.notes && <div style={{ marginTop: 12, fontSize: 13, color: 'var(--text-muted)', fontStyle: 'italic' }}>Note client: {d.notes}</div>}
                  </div>
                  <div className="soa-section">
                    <ActionPanel
                      d={d}
                      loading={loading}
                      onVerifyStock={id => withDelay(exportateurVerifyAndCallSOA, id, '✓ Stock confirmé — tarif de transport demandé au transitaire')}
                      onSendOffer={id => { exportateurSendOffer(id); setToast('✉ Offre envoyée au client'); setTimeout(() => setToast(null), 3500); }}
                      onShip={id => withDelay(exportateurShip, id, '🚢 Marchandise expédiée !')}
                    />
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
