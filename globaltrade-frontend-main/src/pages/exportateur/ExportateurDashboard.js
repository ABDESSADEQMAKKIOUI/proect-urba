import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { StatusBadge } from '../../components/WorkflowTimeline';

export default function ExportateurDashboard() {
  const { demands } = useData();
  const fmt = n => n != null ? new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n) : '—';

  const newDemands  = demands.filter(d => d.status === 'En attente').length;
  const toSendOffer = demands.filter(d => d.status === 'Cotation reçue').length;
  const toShip      = demands.filter(d => d.status === 'Commande confirmée').length;
  const revenue     = demands.filter(d => d.totalOffer).reduce((s, d) => s + d.totalOffer, 0);
  const actionCount = newDemands + toSendOffer + toShip;

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Tableau de bord</h1><p className="page-subtitle">Opérations d'exportation — vue d'ensemble</p></div>
        <Link to="/demands" className="btn btn-primary"><ArrowRight size={15} /> Gérer les dossiers</Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card" style={{ '--card-glow': 'rgba(255,95,95,0.1)' }}>
          <div className="stat-label">Nouvelles demandes</div>
          <div className="stat-value" style={{ color: newDemands > 0 ? 'var(--danger)' : undefined }}>{newDemands}</div>
          <div className="stat-delta" style={{ color: newDemands > 0 ? 'var(--danger)' : undefined }}>{newDemands > 0 ? '⚠ À traiter' : 'Aucune'}</div>
        </div>
        <div className="stat-card" style={{ '--card-glow': 'rgba(61,255,160,0.12)' }}>
          <div className="stat-label">Offres à envoyer</div>
          <div className="stat-value" style={{ color: toSendOffer > 0 ? 'var(--accent)' : undefined }}>{toSendOffer}</div>
          <div className="stat-delta positive">{toSendOffer > 0 ? '⚡ Fret reçu' : 'Aucune'}</div>
        </div>
        <div className="stat-card" style={{ '--card-glow': 'rgba(167,139,250,0.12)' }}>
          <div className="stat-label">Commandes à expédier</div>
          <div className="stat-value" style={{ color: toShip > 0 ? '#a78bfa' : undefined }}>{toShip}</div>
          <div className="stat-delta">{toShip > 0 ? '⚡ Client confirmé' : 'Aucune'}</div>
        </div>
        <div className="stat-card" style={{ '--card-glow': 'rgba(77,159,255,0.12)' }}>
          <div className="stat-label">Volume total offres</div>
          <div className="stat-value" style={{ fontSize: 20, paddingTop: 6 }}>{fmt(revenue)}</div>
          <div className="stat-delta positive">Toutes cotations</div>
        </div>
      </div>

      {actionCount > 0 && (
        <div style={{ background: 'rgba(255,184,77,0.05)', border: '1px solid rgba(255,184,77,0.2)', borderRadius: 'var(--radius)', padding: '16px 20px', marginBottom: 28, display: 'flex', alignItems: 'center', gap: 14 }}>
          <AlertCircle size={20} color="var(--warn)" style={{ flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14 }}>
              {actionCount} action{actionCount > 1 ? 's' : ''} requise{actionCount > 1 ? 's' : ''}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>
              {newDemands > 0 && `${newDemands} nouvelle(s) demande(s) client · `}
              {toSendOffer > 0 && `${toSendOffer} offre(s) à envoyer · `}
              {toShip > 0 && `${toShip} commande(s) à expédier`}
            </div>
          </div>
          <Link to="/demands" className="btn btn-warn" style={{ flexShrink: 0 }}>Traiter <ArrowRight size={13} /></Link>
        </div>
      )}

      <div className="table-wrap">
        <div className="table-header">
          <div className="table-title">Tous les dossiers</div>
          <Link to="/demands" className="btn btn-secondary btn-sm">Voir tout <ArrowRight size={13} /></Link>
        </div>
        <table>
          <thead><tr><th>Référence</th><th>Client</th><th>Produit</th><th>Destination</th><th>Statut</th><th>Offre</th></tr></thead>
          <tbody>
            {demands.map(d => (
              <tr key={d.id}>
                <td className="td-ref">{d.reference}</td>
                <td>{d.clientName}<div className="td-muted">{d.clientCompany}</div></td>
                <td className="td-muted">{d.product?.name}</td>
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
