import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../store/store';
import type { Order, Document as Doc } from '../types';
import { getOrder, updateOrderStatus, deleteOrder } from '../services/orderService';
import {
  getOrderDocuments,
  generateInvoice,
  generateProforma,
  generateCustoms,
  generatePackingList,
  generateBundle,
  downloadDocument,
} from '../services/documentService';
import { addToast } from '../store/uiSlice';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import ConfirmDialog from '../components/ConfirmDialog';

const STATUSES = ['Draft', 'Validated', 'InProgress', 'Shipped', 'Cancelled'] as const;

const DOC_LABELS: Record<string, string> = {
  Invoice:            'Facture',
  ProformaInvoice:    'Proforma',
  CustomsDeclaration: 'Déclaration douane',
  PackingList:        'Liste de colisage',
};

type DocType = 'Invoice' | 'ProformaInvoice' | 'CustomsDeclaration' | 'PackingList';

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((s: RootState) => s.auth);
  const isAdmin = user?.roles?.includes('Admin');

  const [order, setOrder] = useState<Order | null>(null);
  const [docs, setDocs] = useState<Doc[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusValue, setStatusValue] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [carrier, setCarrier] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [generatingDoc, setGeneratingDoc] = useState('');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!id) return;
    Promise.all([getOrder(Number(id)), getOrderDocuments(Number(id))])
      .then(([o, d]) => {
        setOrder(o);
        setStatusValue(o.status);
        setTrackingNumber(o.trackingNumber ?? '');
        setCarrier(o.carrier ?? '');
        setDocs(d);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleStatusUpdate = async () => {
    if (!order) return;
    setUpdatingStatus(true);
    try {
      const updated = await updateOrderStatus(
        order.id, statusValue,
        trackingNumber || undefined,
        carrier || undefined,
      );
      setOrder(updated);
      dispatch(addToast({ type: 'success', message: 'Statut mis à jour' }));
    } catch {
      dispatch(addToast({ type: 'error', message: 'Erreur lors de la mise à jour' }));
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleGenerateDoc = async (type: DocType) => {
    if (!order) return;
    setGeneratingDoc(type);
    try {
      let doc: Doc;
      if (type === 'Invoice') doc = await generateInvoice(order.id);
      else if (type === 'ProformaInvoice') doc = await generateProforma(order.id);
      else if (type === 'CustomsDeclaration') doc = await generateCustoms(order.id);
      else doc = await generatePackingList(order.id);
      setDocs(prev => [...prev.filter(d => d.typeDocument !== type), doc]);
      dispatch(addToast({ type: 'success', message: `${DOC_LABELS[type] ?? type} généré` }));
    } catch {
      dispatch(addToast({ type: 'error', message: 'Erreur génération document' }));
    } finally {
      setGeneratingDoc('');
    }
  };

  const handleBundle = async () => {
    if (!order) return;
    setGeneratingDoc('bundle');
    try {
      const blob = await generateBundle(order.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${order.reference}-documents.zip`;
      a.click();
      URL.revokeObjectURL(url);
      dispatch(addToast({ type: 'success', message: 'Bundle ZIP téléchargé' }));
    } catch {
      dispatch(addToast({ type: 'error', message: 'Erreur génération bundle' }));
    } finally {
      setGeneratingDoc('');
    }
  };

  const handleDownload = async (doc: Doc) => {
    try {
      const blob = await downloadDocument(doc.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${DOC_LABELS[doc.typeDocument] ?? doc.typeDocument}-${order?.reference}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      dispatch(addToast({ type: 'error', message: 'Erreur téléchargement' }));
    }
  };

  const handleDelete = async () => {
    if (!order) return;
    setDeleting(true);
    try {
      await deleteOrder(order.id);
      dispatch(addToast({ type: 'success', message: 'Commande supprimée' }));
      navigate('/orders');
    } catch {
      dispatch(addToast({ type: 'error', message: 'Erreur suppression' }));
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div style={{ padding: 60, textAlign: 'center', color: '#94a3b8' }}>Chargement...</div>
      </Layout>
    );
  }
  if (!order) {
    return (
      <Layout>
        <div style={{ padding: 60, textAlign: 'center', color: '#94a3b8' }}>Commande introuvable</div>
      </Layout>
    );
  }

  const sectionStyle: React.CSSProperties = {
    background: 'white', borderRadius: 12,
    boxShadow: '0 1px 3px rgba(0,0,0,0.08)', marginBottom: 20,
  };
  const sectionHeader: React.CSSProperties = {
    padding: '16px 20px',
    borderBottom: '1px solid #f1f5f9',
    fontSize: 15, fontWeight: 600, color: '#0f172a',
  };
  const sectionBody: React.CSSProperties = { padding: 20 };

  const infoRows = [
    { label: 'Client',        value: order.clientEmail },
    { label: 'Devise',        value: order.currency },
    { label: 'Marge',         value: `${order.marginPercent}%` },
    ...(order.trackingNumber ? [{ label: 'Tracking',      value: order.trackingNumber }] : []),
    ...(order.carrier        ? [{ label: 'Transporteur',  value: order.carrier }]        : []),
  ];

  const priceRows = [
    { label: 'Total HT',          value: order.totalAmount },
    { label: 'Frais transport',   value: order.transportCost },
    { label: 'Marge appliquée',   value: order.sellingPrice - order.totalAmount - order.transportCost },
  ];

  return (
    <Layout>
      <div style={{ padding: 32, maxWidth: 900, margin: '0 auto' }}>
        {/* Page header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
          <div>
            <button
              onClick={() => navigate('/orders')}
              style={{ background: 'none', border: 'none', color: '#64748b', fontSize: 13, cursor: 'pointer', marginBottom: 8, padding: 0 }}
            >
              ← Retour aux commandes
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <h1 style={{ fontSize: 22, fontWeight: 700, color: '#0f172a' }}>{order.reference}</h1>
              <StatusBadge status={order.status} />
            </div>
            <p style={{ color: '#64748b', fontSize: 13, marginTop: 4 }}>
              Créée le {new Date(order.orderDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
          {isAdmin && (
            <button
              onClick={() => setDeleteOpen(true)}
              style={{ padding: '8px 16px', background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: 'pointer' }}
            >
              Supprimer
            </button>
          )}
        </div>

        {/* Info + Pricing grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
          <div style={sectionStyle}>
            <div style={sectionHeader}>Informations</div>
            <div style={{ ...sectionBody, display: 'grid', gap: 12 }}>
              {infoRows.map(item => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 13, color: '#64748b' }}>{item.label}</span>
                  <span style={{ fontSize: 13, fontWeight: 500, color: '#0f172a' }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={sectionStyle}>
            <div style={sectionHeader}>Tarification</div>
            <div style={{ ...sectionBody, display: 'grid', gap: 12 }}>
              {priceRows.map(item => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 13, color: '#64748b' }}>{item.label}</span>
                  <span style={{ fontSize: 13, color: '#475569' }}>
                    {item.value.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} {order.currency}
                  </span>
                </div>
              ))}
              <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: 12, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }}>Prix de vente</span>
                <span style={{ fontSize: 16, fontWeight: 700, color: '#2563eb' }}>
                  {order.sellingPrice.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} {order.currency}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Order lines */}
        <div style={{ ...sectionStyle, marginBottom: 20 }}>
          <div style={sectionHeader}>Lignes de commande ({order.lines?.length ?? 0})</div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc' }}>
                {['Produit', 'Quantité', 'Prix unitaire', 'Poids (kg)', 'Total', 'Stock'].map(h => (
                  <th key={h} style={{
                    padding: '10px 16px', textAlign: 'left',
                    fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase',
                  }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(order.lines ?? []).map((line, i) => (
                <tr key={i} style={{ borderTop: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 500, color: '#0f172a' }}>{line.productName}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: '#475569' }}>{line.quantity}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: '#475569' }}>
                    {line.unitPrice.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} {order.currency}
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: '#475569' }}>{line.weightKg}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 600, color: '#0f172a' }}>
                    {(line.quantity * line.unitPrice).toLocaleString('fr-FR', { minimumFractionDigits: 2 })} {order.currency}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{
                      fontSize: 12, padding: '2px 8px', borderRadius: 12, fontWeight: 500,
                      background: line.stockAvailable ? '#f0fdf4' : '#fef2f2',
                      color: line.stockAvailable ? '#16a34a' : '#dc2626',
                    }}>
                      {line.stockAvailable ? '✓ Disponible' : '✕ Indisponible'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Status update */}
        <div style={{ ...sectionStyle, marginBottom: 20 }}>
          <div style={sectionHeader}>Mettre à jour le statut</div>
          <div style={sectionBody}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: statusValue === 'Shipped' ? '1fr 1fr 1fr auto' : '1fr auto',
              gap: 12, alignItems: 'end',
            }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#64748b', marginBottom: 6 }}>Nouveau statut</label>
                <select
                  value={statusValue}
                  onChange={e => setStatusValue(e.target.value)}
                  style={{ width: '100%', padding: '9px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 13, background: 'white', boxSizing: 'border-box' }}
                >
                  {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              {statusValue === 'Shipped' && (
                <>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#64748b', marginBottom: 6 }}>N° de suivi</label>
                    <input
                      value={trackingNumber}
                      onChange={e => setTrackingNumber(e.target.value)}
                      placeholder="ex: DHL123456"
                      style={{ width: '100%', padding: '9px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 13, boxSizing: 'border-box' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#64748b', marginBottom: 6 }}>Transporteur</label>
                    <input
                      value={carrier}
                      onChange={e => setCarrier(e.target.value)}
                      placeholder="ex: DHL, FedEx"
                      style={{ width: '100%', padding: '9px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 13, boxSizing: 'border-box' }}
                    />
                  </div>
                </>
              )}

              <button
                onClick={handleStatusUpdate}
                disabled={updatingStatus || statusValue === order.status}
                style={{
                  padding: '9px 18px',
                  background: (updatingStatus || statusValue === order.status) ? '#e2e8f0' : '#2563eb',
                  color: (updatingStatus || statusValue === order.status) ? '#94a3b8' : 'white',
                  border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 600,
                  whiteSpace: 'nowrap',
                  cursor: (updatingStatus || statusValue === order.status) ? 'not-allowed' : 'pointer',
                }}
              >
                {updatingStatus ? 'Mise à jour...' : 'Appliquer'}
              </button>
            </div>
          </div>
        </div>

        {/* Documents */}
        <div style={sectionStyle}>
          <div style={{ ...sectionHeader, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Documents</span>
            <button
              onClick={handleBundle}
              disabled={!!generatingDoc}
              style={{
                padding: '6px 14px', background: '#7c3aed', color: 'white',
                border: 'none', borderRadius: 6, fontSize: 12, fontWeight: 600,
                cursor: generatingDoc ? 'not-allowed' : 'pointer',
                opacity: generatingDoc ? 0.7 : 1,
              }}
            >
              {generatingDoc === 'bundle' ? 'Génération...' : '⬇ Bundle ZIP (4 docs)'}
            </button>
          </div>
          <div style={{ ...sectionBody, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
            {(['ProformaInvoice', 'Invoice', 'CustomsDeclaration', 'PackingList'] as DocType[]).map(type => {
              const existing = docs.find(d => d.typeDocument === type);
              return (
                <div key={type} style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: 16, textAlign: 'center' }}>
                  <div style={{ fontSize: 28, marginBottom: 8 }}>📄</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a', marginBottom: 4 }}>
                    {DOC_LABELS[type]}
                  </div>
                  {existing && (
                    <div style={{ fontSize: 11, color: '#64748b', marginBottom: 10 }}>
                      {new Date(existing.generatedAt).toLocaleDateString('fr-FR')}
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
                    <button
                      onClick={() => handleGenerateDoc(type)}
                      disabled={!!generatingDoc}
                      style={{
                        padding: '5px 10px', background: '#eff6ff', color: '#2563eb',
                        border: 'none', borderRadius: 6, fontSize: 11, fontWeight: 500,
                        cursor: generatingDoc ? 'not-allowed' : 'pointer',
                      }}
                    >
                      {generatingDoc === type ? '...' : existing ? 'Regénérer' : 'Générer'}
                    </button>
                    {existing && (
                      <button
                        onClick={() => handleDownload(existing)}
                        style={{ padding: '5px 10px', background: '#f0fdf4', color: '#16a34a', border: 'none', borderRadius: 6, fontSize: 11, fontWeight: 500, cursor: 'pointer' }}
                      >
                        ⬇ PDF
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Supprimer la commande"
        message={`Supprimer ${order.reference} ? Cette action est irréversible.`}
      />
    </Layout>
  );
}
