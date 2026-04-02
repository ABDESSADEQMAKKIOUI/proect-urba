import React, { useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, PackageSearch } from 'lucide-react';
import { useData } from '../context/DataContext';

export default function NewDemand() {
  const { clients, products, addDemand } = useData();
  const navigate = useNavigate();
  const [form, setForm] = useState({ clientId: '', productId: '', quantity: '', destination: '', notes: '' });
  const [submitted, setSubmitted] = useState(false);

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  const selectedProduct = useMemo(
    () => products.find(p => p.id === parseInt(form.productId)), [form.productId, products]
  );

  const merchandiseCost = useMemo(() => {
    if (!selectedProduct || !form.quantity) return null;
    return selectedProduct.pricePerUnit * parseFloat(form.quantity);
  }, [selectedProduct, form.quantity]);

  const fmt = (n) => n != null
    ? new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'EUR' }).format(n) : null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.clientId || !form.productId || !form.quantity || !form.destination) return;
    addDemand(form);
    setSubmitted(true);
    setTimeout(() => navigate('/demands'), 1500);
  };

  if (submitted) {
    return (
      <div style={{ maxWidth: 480, margin: '80px auto', textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800 }}>Demande créée !</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 8 }}>Redirection en cours...</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 720 }}>
      <div className="page-header">
        <div>
          <Link to="/demands" className="btn btn-secondary btn-sm" style={{ marginBottom: 12 }}>
            <ArrowLeft size={13} /> Retour
          </Link>
          <h1 className="page-title">Nouvelle Demande d'Export</h1>
          <p className="page-subtitle">Saisir les informations pour une nouvelle opération d'exportation</p>
        </div>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24, paddingBottom: 20, borderBottom: '1px solid var(--border)' }}>
            <div style={{ width: 38, height: 38, borderRadius: 9, background: 'var(--info-dim)', border: '1px solid rgba(77,159,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <PackageSearch size={17} color="var(--info)" />
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15 }}>Informations du Dossier</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Les champs marqués * sont obligatoires</div>
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label>Client (Importateur) *</label>
              <select value={form.clientId} onChange={set('clientId')} required>
                <option value="">Sélectionner un client...</option>
                {clients.map(c => <option key={c.id} value={c.id}>{c.name} — {c.country}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Destination *</label>
              <input type="text" placeholder="ex: Hamburg, Germany" value={form.destination} onChange={set('destination')} required />
            </div>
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
              {selectedProduct && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Unité: {selectedProduct.unit} — Prix unitaire: {fmt(selectedProduct.pricePerUnit)}</div>}
            </div>
            <div className="form-group full">
              <label>Notes / Remarques</label>
              <textarea placeholder="Informations complémentaires..." value={form.notes} onChange={set('notes')} />
            </div>
          </div>

          {merchandiseCost !== null && (
            <div className="cost-preview" style={{ marginTop: 16 }}>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: 12 }}>Aperçu du Coût</div>
              <div className="cost-row"><span>Coût Marchandise</span><span>{fmt(merchandiseCost)}</span></div>
              <div className="cost-row"><span>Fret Logistique</span><span style={{ color: 'var(--text-faint)' }}>— à demander au transitaire</span></div>
              <div className="cost-row total"><span>Offre Totale</span><span>{fmt(merchandiseCost)} + fret</span></div>
            </div>
          )}

          <div className="form-footer">
            <Link to="/demands" className="btn btn-secondary">Annuler</Link>
            <button type="submit" className="btn btn-primary">Créer la Demande →</button>
          </div>
        </form>
      </div>
    </div>
  );
}
