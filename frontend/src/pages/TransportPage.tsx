import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import type { TransportQuote } from '../types';
import { getQuote } from '../services/transportService';
import { addToast } from '../store/uiSlice';
import Layout from '../components/Layout';

type QuoteForm = {
  originCountry: string;
  destinationCountry: string;
  weightKg: number;
};

export default function TransportPage() {
  const [quotes, setQuotes] = useState<TransportQuote[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const dispatch = useDispatch();

  const { register, handleSubmit, formState: { errors } } = useForm<QuoteForm>({
    defaultValues: { weightKg: 10 },
  });

  const onSubmit = async (data: QuoteForm) => {
    setLoading(true);
    try {
      const result = await getQuote(data.originCountry, data.destinationCountry, Number(data.weightKg));
      const arr = Array.isArray(result) ? result : [result];
      setQuotes(arr.sort((a: TransportQuote, b: TransportQuote) => a.priceEur - b.priceEur));
      setSearched(true);
    } catch {
      dispatch(addToast({ type: 'error', message: 'Erreur lors de la récupération des devis' }));
    } finally {
      setLoading(false);
    }
  };

  const CARRIER_ICONS: Record<string, string> = {
    DHL:    '🟡',
    FedEx:  '🟣',
    Maersk: '🔵',
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '10px 14px',
    border: '1px solid #e2e8f0', borderRadius: 8,
    fontSize: 14, boxSizing: 'border-box',
  };
  const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: 13, fontWeight: 500,
    marginBottom: 6, color: '#374151',
  };

  return (
    <Layout>
      <div style={{ padding: 32, maxWidth: 800, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#0f172a' }}>Devis Transport</h1>
          <p style={{ color: '#64748b', fontSize: 14, marginTop: 4 }}>
            Comparez les tarifs DHL, FedEx et Maersk en temps réel
          </p>
        </div>

        {/* Search form */}
        <div style={{ background: 'white', borderRadius: 12, padding: 24, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', marginBottom: 24 }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: 16, alignItems: 'end' }}>
              <div>
                <label style={labelStyle}>Pays d'origine *</label>
                <input
                  {...register('originCountry', { required: true })}
                  placeholder="ex: France"
                  style={inputStyle}
                />
                {errors.originCountry && <p style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>Requis</p>}
              </div>
              <div>
                <label style={labelStyle}>Pays de destination *</label>
                <input
                  {...register('destinationCountry', { required: true })}
                  placeholder="ex: Maroc"
                  style={inputStyle}
                />
                {errors.destinationCountry && <p style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>Requis</p>}
              </div>
              <div>
                <label style={labelStyle}>Poids (kg) *</label>
                <input
                  type="number" step="0.1" min="0.1"
                  {...register('weightKg', { required: true, valueAsNumber: true })}
                  style={inputStyle}
                />
                {errors.weightKg && <p style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>Requis</p>}
              </div>
              <button
                type="submit"
                disabled={loading}
                style={{
                  padding: '10px 20px',
                  background: loading ? '#93c5fd' : '#2563eb',
                  color: 'white', border: 'none', borderRadius: 8,
                  fontSize: 14, fontWeight: 600,
                  whiteSpace: 'nowrap',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  transition: 'background 0.15s',
                }}
              >
                {loading ? 'Recherche...' : '🔍 Comparer'}
              </button>
            </div>
          </form>
        </div>

        {/* Results */}
        {searched && (
          <div>
            {quotes.length === 0 ? (
              <div style={{ background: 'white', borderRadius: 12, padding: 40, textAlign: 'center', color: '#94a3b8', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                Aucun devis disponible pour ce trajet.
              </div>
            ) : (
              <>
                <h2 style={{ fontSize: 15, fontWeight: 600, color: '#0f172a', marginBottom: 16 }}>
                  {quotes.length} devis disponible{quotes.length > 1 ? 's' : ''}
                  <span style={{ fontSize: 13, fontWeight: 400, color: '#64748b', marginLeft: 8 }}>
                    (résultats mis en cache 30 min)
                  </span>
                </h2>
                <div style={{ display: 'grid', gap: 12 }}>
                  {quotes.map((q, i) => (
                    <div
                      key={i}
                      style={{
                        background: 'white', borderRadius: 12, padding: 20,
                        boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                        border: i === 0 ? '2px solid #16a34a' : '1px solid #e2e8f0',
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <div style={{ fontSize: 32 }}>{CARRIER_ICONS[q.carrier] ?? '📦'}</div>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ fontSize: 16, fontWeight: 700, color: '#0f172a' }}>{q.carrier}</span>
                            {i === 0 && (
                              <span style={{
                                fontSize: 11, padding: '2px 8px',
                                background: '#f0fdf4', color: '#16a34a',
                                borderRadius: 12, fontWeight: 600,
                              }}>
                                Meilleur prix
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: 13, color: '#64748b', marginTop: 2 }}>
                            ⏱ Délai estimé : {q.estimatedDays} jour{q.estimatedDays > 1 ? 's' : ''}
                          </div>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 24, fontWeight: 700, color: i === 0 ? '#16a34a' : '#0f172a' }}>
                          {q.priceEur.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €
                        </div>
                        <div style={{ fontSize: 12, color: '#94a3b8' }}>TTC</div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* Initial empty state */}
        {!searched && (
          <div style={{ background: 'white', borderRadius: 12, padding: 40, textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🚢</div>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: '#0f172a', marginBottom: 8 }}>Transporteurs disponibles</h3>
            <p style={{ color: '#64748b', fontSize: 14, marginBottom: 20 }}>
              Entrez les détails du trajet pour comparer les tarifs
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 24 }}>
              {['DHL 🟡', 'FedEx 🟣', 'Maersk 🔵'].map(c => (
                <div
                  key={c}
                  style={{ padding: '8px 16px', background: '#f8fafc', borderRadius: 8, fontSize: 14, fontWeight: 500, color: '#475569' }}
                >
                  {c}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
