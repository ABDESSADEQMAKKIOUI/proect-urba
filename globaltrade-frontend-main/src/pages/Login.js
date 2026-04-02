import React, { useState } from 'react';
import { Globe, Lock, Mail, ChevronRight } from 'lucide-react';
import { useAuth, MOCK_USERS } from '../context/AuthContext';

const ROLE_COLORS = {
  exportateur: { bg: 'var(--accent-dim)', color: 'var(--accent)', border: 'var(--accent-glow)', label: 'Exportateur', icon: '🏭' },
  client:       { bg: 'var(--info-dim)',   color: 'var(--info)',   border: 'rgba(77,159,255,0.3)', label: 'Client Importateur', icon: '🌍' },
  transitaire:  { bg: 'var(--warn-dim)',   color: 'var(--warn)',   border: 'rgba(255,184,77,0.3)', label: 'Transitaire', icon: '🚢' },
};

export default function Login() {
  const { login, error } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    await login(email, password);
  };

  const fillDemo = (user) => {
    setEmail(user.email);
    setPassword(user.password);
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg)',
      backgroundImage: 'radial-gradient(ellipse 70% 50% at 50% -10%, rgba(61,255,160,0.06) 0%, transparent 60%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    }}>
      <div style={{ width: '100%', maxWidth: 440 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{
            width: 56, height: 56,
            background: 'var(--accent-dim)',
            border: '1px solid var(--accent-glow)',
            borderRadius: 14,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px',
          }}>
            <Globe size={26} color="#3dffa0" />
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, letterSpacing: -0.5 }}>
            Global<span style={{ color: 'var(--accent)' }}>Trade</span> Connect
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 6 }}>
            Plateforme d'Import / Export
          </p>
        </div>

        {/* Login card */}
        <div className="card" style={{ marginBottom: 24 }}>
          <form onSubmit={handleSubmit}>
            <div className="form-group" style={{ marginBottom: 16 }}>
              <label>Adresse Email</label>
              <div style={{ position: 'relative' }}>
                <Mail size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }} />
                <input
                  type="email"
                  placeholder="votre@email.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  style={{ paddingLeft: 40 }}
                  required
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 20 }}>
              <label>Mot de Passe</label>
              <div style={{ position: 'relative' }}>
                <Lock size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }} />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  style={{ paddingLeft: 40 }}
                  required
                />
              </div>
            </div>

            {error && (
              <div style={{
                background: 'var(--danger-dim)', border: '1px solid rgba(255,95,95,0.3)',
                borderRadius: 8, padding: '10px 14px', fontSize: 13,
                color: 'var(--danger)', marginBottom: 16,
              }}>
                {error}
              </div>
            )}

            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
              Se connecter <ChevronRight size={15} />
            </button>
          </form>
        </div>

        {/* Demo accounts */}
        <div>
          <div style={{ textAlign: 'center', fontSize: 11, fontWeight: 600, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: 14 }}>
            Comptes de démonstration
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {MOCK_USERS.map(u => {
              const style = ROLE_COLORS[u.role];
              return (
                <button
                  key={u.id}
                  onClick={() => fillDemo(u)}
                  style={{
                    background: style.bg,
                    border: `1px solid ${style.border}`,
                    borderRadius: 10,
                    padding: '12px 16px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    textAlign: 'left',
                    transition: 'opacity 0.15s',
                    fontFamily: 'var(--font-body)',
                  }}
                  onMouseEnter={e => e.currentTarget.style.opacity = '0.8'}
                  onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                >
                  <span style={{ fontSize: 22 }}>{style.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text)' }}>{u.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u.company}</div>
                  </div>
                  <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', color: style.color }}>
                    {style.label}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
