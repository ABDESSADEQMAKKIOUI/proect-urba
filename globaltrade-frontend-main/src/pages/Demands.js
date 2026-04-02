import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Truck, CheckCircle, ChevronDown, ChevronUp, Wifi } from 'lucide-react';
import { STATUS_COLOR } from '../data/mockData';

export default function Demands({ demands, onGetQuote, onValidate }) {
  const [filter, setFilter] = useState('Tous');
  const [expanded, setExpanded] = useState(null);
  const [loading, setLoading] = useState(null);
  const [toast, setToast] = useState(null);

  const filters = ['Tous', 'Créé', 'Cotation Obtenue', 'Validé', 'Expédié'];

  const filtered = filter === 'Tous' ? demands : demands.filter(d => d.status === filter);

  const fmt = (n) => n !== null && n !== undefined
    ? new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'EUR' }).format(n)
    : '—';

  const handleGetQuote = async (id) => {
    setLoading(id);
    // Simulate network call to external logistics web service
    await new Promise(r => setTimeout(r, 1800));
    onGetQuote(id);
    setLoading(null);
    showToast('✓ Cotation logistique reçue du service externe');
  };

  const handleValidate = (id) => {
    onValidate(id);
    showToast('✓ Dossier validé avec succès');
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Demandes d'Exportation</h1>
          <p className="page-subtitle">Gérez et suivez toutes vos demandes d'export</p>
        </div>
        <Link to="/demands/new" className="btn btn-primary">
          <Plus size={15} /> Nouvelle Demande
        </Link>
      </div>

      <div className="filters-bar">
        {filters.map(f => (
          <button
            key={f}
            className={`filter-chip ${filter === f ? 'active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f}
            {f !== 'Tous' && (
              <span style={{ marginLeft: 4, opacity: 0.6 }}>
                ({demands.filter(d => d.status === f).length})
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Référence</th>
              <th>Client / Pays</th>
              <th>Produit</th>
              <th>Qté</th>
              <th>Destination</th>
              <th>Statut</th>
              <th>Offre Totale</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8}>
                  <div className="empty-state">
                    <div className="empty-icon">📦</div>
                    <h3>Aucune demande</h3>
                    <p>Aucun résultat pour ce filtre.</p>
                  </div>
                </td>
              </tr>
            )}
            {filtered.map(d => (
              <React.Fragment key={d.id}>
                <tr
                  onClick={() => setExpanded(expanded === d.id ? null : d.id)}
                  style={{ cursor: 'pointer' }}
                >
                  <td className="td-ref">{d.reference}</td>
                  <td>
                    <div>{d.client?.name}</div>
                    <div className="td-muted">{d.client?.country}</div>
                  </td>
                  <td className="td-muted">{d.product?.name}</td>
                  <td className="td-muted">{d.quantity} {d.product?.unit}</td>
                  <td className="td-muted">{d.destination}</td>
                  <td><span className={`badge ${STATUS_COLOR[d.status]}`}>{d.status}</span></td>
                  <td className="td-amount">{fmt(d.totalOffer)}</td>
                  <td>
                    {expanded === d.id ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
                  </td>
                </tr>

                {expanded === d.id && (
                  <tr>
                    <td colSpan={8} style={{ padding: 0, background: 'var(--bg-3)' }}>
                      <div style={{ padding: '20px 24px' }}>
                        {/* Cost breakdown */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                          <div>
                            <div className="nav-section-label" style={{ marginBottom: 12 }}>Détails du Dossier</div>
                            <div style={{ fontSize: 13, display: 'flex', flexDirection: 'column', gap: 8 }}>
                              <div className="flex-between">
                                <span style={{ color: 'var(--text-muted)' }}>Date de création</span>
                                <span>{d.createdAt}</span>
                              </div>
                              <div className="flex-between">
                                <span style={{ color: 'var(--text-muted)' }}>Marchandise</span>
                                <span>{fmt(d.merchandiseCost)}</span>
                              </div>
                              <div className="flex-between">
                                <span style={{ color: 'var(--text-muted)' }}>Fret logistique</span>
                                <span style={{ color: d.transport ? 'var(--warn)' : 'var(--text-faint)' }}>
                                  {d.transport ? fmt(d.transport) : 'Non obtenu'}
                                </span>
                              </div>
                              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 8, marginTop: 4 }} className="flex-between">
                                <span style={{ fontWeight: 700 }}>Offre Totale</span>
                                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, color: 'var(--accent)' }}>
                                  {fmt(d.totalOffer)}
                                </span>
                              </div>
                            </div>
                            {d.notes && (
                              <div style={{ marginTop: 16, fontSize: 13, color: 'var(--text-muted)', fontStyle: 'italic' }}>
                                Note: {d.notes}
                              </div>
                            )}
                          </div>

                          {/* SOA section */}
                          <div className="soa-section">
                            <div className="soa-label">
                              <Wifi size={13} />
                              Service Transport
                            </div>
                            <div className="soa-desc">
                              Demandez un tarif de transport directement depuis ce dossier.
                            </div>
                            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                              {d.status === 'Créé' && (
                                <button
                                  className={`btn btn-warn ${loading === d.id ? 'soa-loading' : ''}`}
                                  onClick={(e) => { e.stopPropagation(); handleGetQuote(d.id); }}
                                  disabled={loading === d.id}
                                >
                                  <Truck size={14} />
                                  {loading === d.id ? 'Interrogation du service...' : 'Obtenir Cotation Logistique'}
                                </button>
                              )}
                              {d.status === 'Cotation Obtenue' && (
                                <>
                                  <div style={{ fontSize: 13, color: 'var(--warn)', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                                    <CheckCircle size={14} /> Cotation reçue: {fmt(d.transport)}
                                  </div>
                                  <button
                                    className="btn btn-success"
                                    onClick={(e) => { e.stopPropagation(); handleValidate(d.id); }}
                                  >
                                    <CheckCircle size={14} />
                                    Valider le Dossier
                                  </button>
                                </>
                              )}
                              {(d.status === 'Validé' || d.status === 'Expédié') && (
                                <div style={{ fontSize: 13, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 6 }}>
                                  <CheckCircle size={14} /> Dossier finalisé — Cotation intégrée
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {toast && (
        <div className="toast">
          <CheckCircle size={15} />
          {toast}
        </div>
      )}
    </div>
  );
}
