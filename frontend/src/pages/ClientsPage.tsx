import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../store/store';
import type { Client, CreateClientDto } from '../types';
import { getClients, createClient, updateClient, deleteClient } from '../services/clientService';
import { addToast } from '../store/uiSlice';
import Layout from '../components/Layout';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState<Client | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Client | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const { user } = useSelector((s: RootState) => s.auth);
  const isAdmin = user?.roles?.includes('Admin');
  const dispatch = useDispatch();

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateClientDto>();

  useEffect(() => {
    getClients()
      .then(setClients)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const openCreate = () => {
    setEditTarget(null);
    reset({ nom: '', email: '', telephone: '', pays: '' });
    setShowForm(true);
  };

  const openEdit = (c: Client) => {
    setEditTarget(c);
    reset({ nom: c.nom, email: c.email, telephone: c.telephone ?? '', pays: c.pays ?? '' });
    setShowForm(true);
  };

  const onSubmit = async (data: CreateClientDto) => {
    setSubmitting(true);
    try {
      if (editTarget) {
        const updated = await updateClient(editTarget.id, data);
        setClients(prev => prev.map(c => c.id === editTarget.id ? updated : c));
        dispatch(addToast({ type: 'success', message: 'Client mis à jour' }));
      } else {
        const created = await createClient(data);
        setClients(prev => [created, ...prev]);
        dispatch(addToast({ type: 'success', message: 'Client créé' }));
      }
      setShowForm(false);
    } catch {
      dispatch(addToast({ type: 'error', message: 'Erreur lors de la sauvegarde' }));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteClient(deleteTarget.id);
      setClients(prev => prev.filter(c => c.id !== deleteTarget.id));
      dispatch(addToast({ type: 'success', message: 'Client supprimé' }));
      setDeleteTarget(null);
    } catch {
      dispatch(addToast({ type: 'error', message: 'Erreur lors de la suppression' }));
    } finally {
      setDeleting(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '9px 12px',
    border: '1px solid #e2e8f0', borderRadius: 8,
    fontSize: 13, boxSizing: 'border-box',
  };
  const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: 13, fontWeight: 500,
    marginBottom: 6, color: '#374151',
  };

  return (
    <Layout>
      <div style={{ padding: 32 }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: '#0f172a' }}>Clients</h1>
            <p style={{ color: '#64748b', fontSize: 14, marginTop: 4 }}>
              {clients.length} client{clients.length > 1 ? 's' : ''} enregistré{clients.length > 1 ? 's' : ''}
            </p>
          </div>
          <button
            onClick={openCreate}
            style={{
              background: '#2563eb', color: 'white', border: 'none', borderRadius: 8,
              padding: '10px 18px', fontSize: 14, fontWeight: 600, cursor: 'pointer',
            }}
          >
            + Nouveau client
          </button>
        </div>

        {/* Table */}
        <div style={{ background: 'white', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
          {loading ? (
            <div style={{ padding: 60, textAlign: 'center', color: '#94a3b8' }}>Chargement...</div>
          ) : clients.length === 0 ? (
            <div style={{ padding: 60, textAlign: 'center', color: '#94a3b8' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>👥</div>
              <p>Aucun client. Ajoutez votre premier client.</p>
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8fafc' }}>
                  {['Nom', 'Email', 'Téléphone', 'Pays', 'Créé le', 'Actions'].map(h => (
                    <th key={h} style={{
                      padding: '12px 16px', textAlign: 'left',
                      fontSize: 11, fontWeight: 700, color: '#64748b',
                      textTransform: 'uppercase', letterSpacing: '0.5px',
                    }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {clients.map(c => (
                  <tr
                    key={c.id}
                    style={{ borderTop: '1px solid #f1f5f9' }}
                    onMouseEnter={e => (e.currentTarget.style.background = '#fafbfc')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                  >
                    <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 600, color: '#0f172a' }}>{c.nom}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#475569' }}>{c.email}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#475569' }}>{c.telephone ?? '—'}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#475569' }}>{c.pays ?? '—'}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#64748b' }}>
                      {new Date(c.createdAt).toLocaleDateString('fr-FR')}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          onClick={() => openEdit(c)}
                          style={{ padding: '4px 10px', background: '#eff6ff', color: '#2563eb', border: 'none', borderRadius: 6, fontSize: 12, fontWeight: 500, cursor: 'pointer' }}
                        >
                          Modifier
                        </button>
                        {isAdmin && (
                          <button
                            onClick={() => setDeleteTarget(c)}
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

      {/* Create / Edit Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        title={editTarget ? 'Modifier le client' : 'Nouveau client'}
        width={480}
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          <div style={{ display: 'grid', gap: 16 }}>
            <div>
              <label style={labelStyle}>Nom *</label>
              <input
                {...register('nom', { required: true })}
                style={inputStyle}
                placeholder="Nom de la société ou du contact"
              />
              {errors.nom && <p style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>Nom requis</p>}
            </div>
            <div>
              <label style={labelStyle}>Email *</label>
              <input
                type="email"
                {...register('email', { required: true })}
                style={inputStyle}
                placeholder="contact@client.com"
              />
              {errors.email && <p style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>Email requis</p>}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={labelStyle}>Téléphone</label>
                <input {...register('telephone')} style={inputStyle} placeholder="+33 6 00 00 00 00" />
              </div>
              <div>
                <label style={labelStyle}>Pays</label>
                <input {...register('pays')} style={inputStyle} placeholder="France, Maroc..." />
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 24, borderTop: '1px solid #f1f5f9', paddingTop: 16 }}>
            <button
              type="button"
              onClick={() => setShowForm(false)}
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
              {submitting ? 'Sauvegarde...' : editTarget ? 'Enregistrer' : 'Créer'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Supprimer le client"
        message={`Supprimer "${deleteTarget?.nom}" ? Cette action est irréversible.`}
      />
    </Layout>
  );
}
