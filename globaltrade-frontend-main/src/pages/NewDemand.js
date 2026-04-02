import React, { useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, PackageSearch } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';

export default function NewDemand() {
  const { products, clientSubmitDemand } = useData();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    clientEmail: '', clientName: '', clientCompany: '', clientCountry: '',
    productId: '', quantity: '', destination: '', notes: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.productId || !form.quantity || !form.destination) return;
    setSubmitting(true);
    try {
      // Use typed client info, or fall back to logged-in user
      const clientInfo = {
        email: form.clientEmail || user?.email || '',
        name: form.clientName || user?.name || '',
        company: form.clientCompany || user?.company || '',
        country: form.clientCountry || '',
      };
      await clientSubmitDemand(
        { productId: form.productId, quantity: form.quantity, destination: form.destination, notes: form.notes, clientCountry: clientInfo.country },
        { email: clientInfo.email, name: clientInfo.name, company: clientInfo.company }
      );
      setSubmitted(true);
      setTimeout(() => navigate('/demands'), 1500);
    } finally {
      setSubmitting(false);
    }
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
              <label>Email du Client *</label>
              <input type="email" placeholder="client@example.com" value={form.clientEmail} onChange={set('clientEmail')} required />
            </div>
            <div className="form-group">
              <label>Nom du Client</label>
              <input type="text" placeholder="ex: Hans Müller" value={form.clientName} onChange={set('clientName')} />
            </div>
            <div className="form-group">
              <label>Société</label>
              <input type="text" placeholder="ex: Meridian Trade GmbH" value={form.clientCompany} onChange={set('clientCompany')} />
            </div>
            <div className="form-group">
              <label>Pays du Client</label>
              <input type="text" placeholder="ex: Germany" value={form.clientCountry} onChange={set('clientCountry')} />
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
            <div className="form-group">
              <label>Destination *</label>
              <input type="text" placeholder="ex: Hamburg, Germany" value={form.destination} onChange={set('destination')} required />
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
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Création...' : 'Créer la Demande →'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
