import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../store/store';
import type { Order, Client, CreateOrderDto } from '../types';
import { getOrders, createOrder, deleteOrder } from '../services/orderService';
import { getClients } from '../services/clientService';
import { addToast } from '../store/uiSlice';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';

type OrderForm = {
  clientId: string;
  clientEmail: string;
  currency: string;
  marginPercent: number;
  lines: {
    productName: string;
    quantity: number;
    unitPrice: number;
    weightKg: number;
    stockAvailable: boolean;
  }[];
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Order | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { user } = useSelector((s: RootState) => s.auth);
  const isAdmin = user?.roles?.includes('Admin');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    register, handleSubmit, control, watch, setValue, reset,
    formState: { errors },
  } = useForm<OrderForm>({
    defaultValues: {
      currency: 'EUR',
      marginPercent: 0,
      lines: [{ productName: '', quantity: 1, unitPrice: 0, weightKg: 0, stockAvailable: true }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'lines' });
  const selectedClientId = watch('clientId');

  useEffect(() => {
    Promise.all([getOrders(), getClients()])
      .then(([o, c]) => { setOrders(o); setClients(c); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const c = clients.find(cl => cl.id.toString() === selectedClientId);
    if (c) setValue('clientEmail', c.email);
  }, [selectedClientId, clients, setValue]);

  const onSubmit = async (data: OrderForm) => {
    setSubmitting(true);
    try {
      const dto: CreateOrderDto = {
        clientId: Number(data.clientId),
        clientEmail: data.clientEmail,
        currency: data.currency,
        marginPercent: Number(data.marginPercent),
        lines: data.lines.map(l => ({
          productName: l.productName,
          quantity: Number(l.quantity),
          unitPrice: Number(l.unitPrice),
          weightKg: Number(l.weightKg),
          stockAvailable: l.stockAvailable,
        })),
      };
      const created = await createOrder(dto);
      setOrders(prev => [created, ...prev]);
      dispatch(addToast({ type: 'success', message: `Commande ${created.reference} créée` }));
      setShowCreate(false);
      reset();
    } catch {
      dispatch(addToast({ type: 'error', message: 'Erreur lors de la création' }));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteOrder(deleteTarget.id);
      setOrders(prev => prev.filter(o => o.id !== deleteTarget.id));
      dispatch(addToast({ type: 'success', message: 'Commande supprimée' }));
      setDeleteTarget(null);
    } catch {
      dispatch(addToast({ type: 'error', message: 'Erreur lors de la suppression' }));
    } finally {
      setDeleting(false);
    }
  };

  const closeCreate = () => { setShowCreate(false); reset(); };

  return (
    <Layout>
      <div style={{ padding: 32 }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: '#0f172a' }}>Commandes</h1>
            <p style={{ color: '#64748b', fontSize: 14, marginTop: 4 }}>
              {orders.length} commande{orders.length > 1 ? 's' : ''} au total
            </p>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            style={{
              background: '#2563eb', color: 'white', border: 'none', borderRadius: 8,
              padding: '10px 18px', fontSize: 14, fontWeight: 600,
              display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer',
            }}
          >
            + Nouvelle commande
          </button>
        </div>

        {/* Table */}
        <div style={{ background: 'white', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
          {loading ? (
            <div style={{ padding: 60, textAlign: 'center', color: '#94a3b8' }}>Chargement...</div>
          ) : orders.length === 0 ? (
            <div style={{ padding: 60, textAlign: 'center', color: '#94a3b8' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>📋</div>
              <p>Aucune commande. Créez votre première commande.</p>
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8fafc' }}>
                  {['Référence', 'Client', 'Statut', 'Total HT', 'Prix Vente', 'Devise', 'Date', 'Actions'].map(h => (
                    <th key={h} style={{
                      padding: '12px 16px', textAlign: 'left',
                      fontSize: 11, fontWeight: 700, color: '#64748b',
                      textTransform: 'uppercase', letterSpacing: '0.5px', whiteSpace: 'nowrap',
                    }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr
                    key={order.id}
                    style={{ borderTop: '1px solid #f1f5f9' }}
                    onMouseEnter={e => (e.currentTarget.style.background = '#fafbfc')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                  >
                    <td style={{ padding: '12px 16px' }}>
                      <button
                        onClick={() => navigate(`/orders/${order.id}`)}
                        style={{ background: 'none', border: 'none', color: '#2563eb', fontSize: 13, fontWeight: 600, cursor: 'pointer', padding: 0 }}
                      >
                        {order.reference}
                      </button>
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#475569' }}>{order.clientEmail}</td>
                    <td style={{ padding: '12px 16px' }}><StatusBadge status={order.status} /></td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#475569' }}>
                      {(order.totalAmount ?? 0).toLocaleString('fr-FR', { minimumFractionDigits: 2 })}
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 600, color: '#0f172a' }}>
                      {(order.sellingPrice ?? 0).toLocaleString('fr-FR', { minimumFractionDigits: 2 })}
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#475569' }}>{order.currency}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#64748b' }}>
                      {new Date(order.orderDate).toLocaleDateString('fr-FR')}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          onClick={() => navigate(`/orders/${order.id}`)}
                          style={{ padding: '4px 10px', background: '#eff6ff', color: '#2563eb', border: 'none', borderRadius: 6, fontSize: 12, fontWeight: 500, cursor: 'pointer' }}
                        >
                          Détails
                        </button>
                        {isAdmin && (
                          <button
                            onClick={() => setDeleteTarget(order)}
                            style={{ padding: '4px 10px', background: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: 6, fontSize: 12, fontWeight: 500, cursor: 'pointer' }}
                          >
                            Supprimer
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Create Order Modal */}
      <Modal isOpen={showCreate} onClose={closeCreate} title="Nouvelle commande" width={700}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}>Client *</label>
              <select
                {...register('clientId', { required: true })}
                style={{ width: '100%', padding: '9px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 13, background: 'white', boxSizing: 'border-box' }}
              >
                <option value="">Sélectionner un client</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>{c.nom} ({c.email})</option>
                ))}
              </select>
              {errors.clientId && <p style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>Client requis</p>}
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}>Email client *</label>
              <input
                {...register('clientEmail', { required: true })}
                style={{ width: '100%', padding: '9px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 13, boxSizing: 'border-box' }}
              />
              {errors.clientEmail && <p style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>Email requis</p>}
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}>Devise</label>
              <select
                {...register('currency')}
                style={{ width: '100%', padding: '9px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 13, background: 'white', boxSizing: 'border-box' }}
              >
                <option value="EUR">EUR</option>
                <option value="USD">USD</option>
                <option value="MAD">MAD</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}>Marge (%)</label>
              <input
                type="number"
                step="0.01"
                {...register('marginPercent')}
                style={{ width: '100%', padding: '9px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 13, boxSizing: 'border-box' }}
              />
            </div>
          </div>

          {/* Order lines */}
          <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: 16, marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, color: '#0f172a' }}>Lignes de commande</h3>
              <button
                type="button"
                onClick={() => append({ productName: '', quantity: 1, unitPrice: 0, weightKg: 0, stockAvailable: true })}
                style={{ padding: '5px 12px', background: '#eff6ff', color: '#2563eb', border: 'none', borderRadius: 6, fontSize: 12, fontWeight: 500, cursor: 'pointer' }}
              >
                + Ajouter ligne
              </button>
            </div>

            {fields.map((field, i) => (
              <div key={field.id} style={{
                background: '#f8fafc', borderRadius: 8, padding: 12, marginBottom: 8,
                display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr auto auto', gap: 8, alignItems: 'end',
              }}>
                <div>
                  {i === 0 && <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#64748b', marginBottom: 4 }}>PRODUIT</label>}
                  <input
                    {...register(`lines.${i}.productName`, { required: true })}
                    placeholder="Nom du produit"
                    style={{ width: '100%', padding: '7px 10px', border: '1px solid #e2e8f0', borderRadius: 6, fontSize: 13, boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  {i === 0 && <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#64748b', marginBottom: 4 }}>QTÉ</label>}
                  <input
                    type="number" min="1"
                    {...register(`lines.${i}.quantity`, { valueAsNumber: true })}
                    style={{ width: '100%', padding: '7px 10px', border: '1px solid #e2e8f0', borderRadius: 6, fontSize: 13, boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  {i === 0 && <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#64748b', marginBottom: 4 }}>PRIX U.</label>}
                  <input
                    type="number" step="0.01"
                    {...register(`lines.${i}.unitPrice`, { valueAsNumber: true })}
                    style={{ width: '100%', padding: '7px 10px', border: '1px solid #e2e8f0', borderRadius: 6, fontSize: 13, boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  {i === 0 && <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#64748b', marginBottom: 4 }}>POIDS (kg)</label>}
                  <input
                    type="number" step="0.1"
                    {...register(`lines.${i}.weightKg`, { valueAsNumber: true })}
                    style={{ width: '100%', padding: '7px 10px', border: '1px solid #e2e8f0', borderRadius: 6, fontSize: 13, boxSizing: 'border-box' }}
                  />
                </div>
                <div style={{ textAlign: 'center' }}>
                  {i === 0 && <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#64748b', marginBottom: 4 }}>STOCK</label>}
                  <input
                    type="checkbox"
                    {...register(`lines.${i}.stockAvailable`)}
                    style={{ width: 16, height: 16, marginBottom: 8 }}
                  />
                </div>
                {fields.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => remove(i)}
                    style={{ padding: '7px 8px', background: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer' }}
                  >
                    ×
                  </button>
                ) : (
                  <div />
                )}
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', borderTop: '1px solid #f1f5f9', paddingTop: 16 }}>
            <button
              type="button"
              onClick={closeCreate}
              style={{ padding: '9px 18px', background: '#f1f5f9', color: '#475569', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: 'pointer' }}
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={submitting}
              style={{
                padding: '9px 18px',
                background: submitting ? '#93c5fd' : '#2563eb',
                color: 'white', border: 'none', borderRadius: 8,
                fontSize: 14, fontWeight: 600,
                cursor: submitting ? 'not-allowed' : 'pointer',
              }}
            >
              {submitting ? 'Création...' : 'Créer la commande'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Supprimer la commande"
        message={`Êtes-vous sûr de vouloir supprimer la commande ${deleteTarget?.reference} ? Cette action est irréversible.`}
      />
    </Layout>
  );
}
