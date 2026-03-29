import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import type { RegisterUserDto } from '../types';
import { registerUser } from '../services/authService';
import { addToast } from '../store/uiSlice';
import Layout from '../components/Layout';

export default function UsersPage() {
  const [submitting, setSubmitting] = useState(false);
  const dispatch = useDispatch();

  const { register, handleSubmit, reset, formState: { errors } } = useForm<RegisterUserDto>({
    defaultValues: { role: 'Exporter' },
  });

  const onSubmit = async (data: RegisterUserDto) => {
    setSubmitting(true);
    try {
      await registerUser(data);
      dispatch(addToast({ type: 'success', message: `Utilisateur ${data.email} créé avec le rôle ${data.role}` }));
      reset({ email: '', password: '', role: 'Exporter' });
    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      dispatch(addToast({ type: 'error', message: message ?? 'Erreur lors de la création' }));
    } finally {
      setSubmitting(false);
    }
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

  const roleInfo = [
    {
      role: 'Admin',
      color: '#d97706', bg: '#fffbeb', icon: '🛡',
      desc: 'Accès complet au système. Peut gérer les utilisateurs, supprimer des commandes et clients, superviser toutes les opérations.',
    },
    {
      role: 'Exportateur',
      color: '#2563eb', bg: '#eff6ff', icon: '🏭',
      desc: 'Peut créer et gérer des commandes et clients, générer des documents PDF et consulter les devis transport.',
    },
  ];

  return (
    <Layout>
      <div style={{ padding: 32, maxWidth: 700, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#0f172a' }}>Gestion des utilisateurs</h1>
          <p style={{ color: '#64748b', fontSize: 14, marginTop: 4 }}>
            Réservé aux administrateurs — Créez des comptes pour les membres de l'équipe
          </p>
        </div>

        {/* Role info cards */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 28 }}>
          {roleInfo.map(r => (
            <div
              key={r.role}
              style={{
                background: r.bg,
                border: `1px solid ${r.color}33`,
                borderRadius: 10, padding: 16,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <span style={{ fontSize: 20 }}>{r.icon}</span>
                <span style={{ fontSize: 14, fontWeight: 700, color: r.color }}>{r.role}</span>
              </div>
              <p style={{ fontSize: 13, color: '#475569', lineHeight: 1.5 }}>{r.desc}</p>
            </div>
          ))}
        </div>

        {/* Create user form */}
        <div style={{ background: 'white', borderRadius: 12, padding: 28, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <h2 style={{ fontSize: 16, fontWeight: 600, color: '#0f172a', marginBottom: 20 }}>
            Créer un nouvel utilisateur
          </h2>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div style={{ display: 'grid', gap: 16 }}>
              <div>
                <label style={labelStyle}>Email *</label>
                <input
                  type="email"
                  {...register('email', { required: true })}
                  style={inputStyle}
                  placeholder="user@company.com"
                />
                {errors.email && <p style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>Email requis</p>}
              </div>
              <div>
                <label style={labelStyle}>Mot de passe *</label>
                <input
                  type="password"
                  {...register('password', { required: true, minLength: 6 })}
                  style={inputStyle}
                  placeholder="Minimum 6 caractères"
                />
                {errors.password && (
                  <p style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>
                    {errors.password.type === 'minLength' ? 'Minimum 6 caractères' : 'Mot de passe requis'}
                  </p>
                )}
              </div>
              <div>
                <label style={labelStyle}>Rôle *</label>
                <select
                  {...register('role', { required: true })}
                  style={{ ...inputStyle, background: 'white' }}
                >
                  <option value="Exporter">Exportateur</option>
                  <option value="Admin">Administrateur</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={submitting}
                style={{
                  padding: '11px',
                  background: submitting ? '#93c5fd' : '#2563eb',
                  color: 'white', border: 'none', borderRadius: 8,
                  fontSize: 14, fontWeight: 600,
                  cursor: submitting ? 'not-allowed' : 'pointer',
                  transition: 'background 0.15s',
                }}
              >
                {submitting ? 'Création en cours...' : 'Créer le compte'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
