import React from 'react';
import { Tag, Archive } from 'lucide-react';
import { useData } from '../context/DataContext';
const ICONS = ['🫒','⛏️','🐟','🧶','🌺'];
export default function Products() {
  const { products } = useData();
  const fmt = (n) => new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'EUR' }).format(n);
  const fmtStock = (n) => new Intl.NumberFormat('fr-MA').format(n);
  return (
    <div>
      <div className="page-header"><div><h1 className="page-title">Catalogue Produits</h1><p className="page-subtitle">Fiches produits disponibles à l'exportation</p></div></div>
      <div className="grid-cards">
        {products.map((p, i) => (
          <div className="entity-card" key={p.id}>
            <div className="entity-card-icon" style={{ background: 'var(--accent-dim)', border: '1px solid var(--accent-glow)', fontSize: 22 }}>{ICONS[i] || '📦'}</div>
            <h3>{p.name}</h3>
            <div className="meta"><span><Tag size={12} /> Prix: <strong style={{ color: 'var(--accent)' }}>{fmt(p.pricePerUnit)}</strong> / {p.unit}</span><span><Archive size={12} /> Stock: {fmtStock(p.stock)} {p.unit}s</span></div>
          </div>
        ))}
      </div>
    </div>
  );
}
