import React from 'react';
import { Globe, Mail, Phone } from 'lucide-react';
import { useData } from '../context/DataContext';
const FLAG = { Germany: '🇩🇪', Japan: '🇯🇵', USA: '🇺🇸', France: '🇫🇷' };
export default function Clients() {
  const { clients } = useData();
  return (
    <div>
      <div className="page-header"><div><h1 className="page-title">Clients Importateurs</h1><p className="page-subtitle">Référentiel des partenaires commerciaux internationaux</p></div></div>
      <div className="grid-cards">
        {clients.map(c => (
          <div className="entity-card" key={c.id}>
            <div className="entity-card-icon" style={{ background: 'var(--info-dim)', border: '1px solid rgba(77,159,255,0.2)' }}>{FLAG[c.country] || '🌍'}</div>
            <h3>{c.name}</h3>
            <div className="meta"><span><Globe size={12} /> {c.country}</span><span><Mail size={12} /> {c.email}</span><span><Phone size={12} /> {c.phone}</span></div>
          </div>
        ))}
      </div>
    </div>
  );
}
