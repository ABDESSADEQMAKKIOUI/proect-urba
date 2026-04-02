import React from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, Clock, CheckCircle, Package, ArrowRight, Zap } from 'lucide-react';
import { STATUS_COLOR } from '../data/mockData';

export default function Dashboard({ demands }) {
  const total = demands.length;
  const quoted = demands.filter(d => d.status === 'Cotation Obtenue').length;
  const validated = demands.filter(d => d.status === 'Validé').length;
  const totalRevenue = demands
    .filter(d => d.totalOffer)
    .reduce((sum, d) => sum + d.totalOffer, 0);

  const recent = [...demands].slice(0, 5);

  const fmt = (n) => n !== null && n !== undefined
    ? new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n)
    : '—';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Tableau de Bord</h1>
          <p className="page-subtitle">Vue d'ensemble des opérations d'exportation</p>
        </div>
        <Link to="/demands/new" className="btn btn-primary">
          <Zap size={15} />
          Nouvelle Demande
        </Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card" style={{ '--card-glow': 'rgba(77,159,255,0.12)' }}>
          <div className="stat-label">Demandes Totales</div>
          <div className="stat-value">{total}</div>
          <div className="stat-delta positive">↑ Actif ce mois</div>
        </div>
        <div className="stat-card" style={{ '--card-glow': 'rgba(255,184,77,0.12)' }}>
          <div className="stat-label">En Attente Validation</div>
          <div className="stat-value">{quoted}</div>
          <div className="stat-delta">Cotation reçue</div>
        </div>
        <div className="stat-card" style={{ '--card-glow': 'rgba(61,255,160,0.12)' }}>
          <div className="stat-label">Dossiers Validés</div>
          <div className="stat-value">{validated}</div>
          <div className="stat-delta positive">Prêts à expédier</div>
        </div>
        <div className="stat-card" style={{ '--card-glow': 'rgba(167,139,250,0.12)' }}>
          <div className="stat-label">Volume Offres</div>
          <div className="stat-value" style={{ fontSize: 22, paddingTop: 4 }}>{fmt(totalRevenue)}</div>
          <div className="stat-delta positive">Toutes cotations</div>
        </div>
      </div>

      {/* SOA highlight */}
      <div className="card" style={{ marginBottom: 28, borderColor: 'rgba(61,255,160,0.2)', background: 'linear-gradient(135deg, rgba(61,255,160,0.04), rgba(77,159,255,0.04))' }}>
        <div className="flex-row">
          <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(61,255,160,0.1)', border: '1px solid rgba(61,255,160,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Zap size={18} color="#3dffa0" />
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15 }}>Intégration Transport Active</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>
              Le service de tarification transport est connecté. Vous pouvez demander un tarif directement depuis chaque dossier.
            </div>
          </div>
          <Link to="/demands" className="btn btn-secondary" style={{ marginLeft: 'auto', flexShrink: 0 }}>
            Voir les demandes <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      <div className="table-wrap">
        <div className="table-header">
          <div className="table-title">Demandes Récentes</div>
          <Link to="/demands" className="btn btn-secondary btn-sm">Voir tout <ArrowRight size={13} /></Link>
        </div>
        <table>
          <thead>
            <tr>
              <th>Référence</th>
              <th>Client</th>
              <th>Produit</th>
              <th>Destination</th>
              <th>Statut</th>
              <th>Offre Totale</th>
            </tr>
          </thead>
          <tbody>
            {recent.map(d => (
              <tr key={d.id}>
                <td className="td-ref">{d.reference}</td>
                <td>{d.client?.name}<div className="td-muted">{d.client?.country}</div></td>
                <td className="td-muted">{d.product?.name}</td>
                <td className="td-muted">{d.destination}</td>
                <td><span className={`badge ${STATUS_COLOR[d.status]}`}>{d.status}</span></td>
                <td className="td-amount">{fmt(d.totalOffer)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
