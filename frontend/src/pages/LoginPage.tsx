import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { jwtDecode } from 'jwt-decode';
import { login } from '../services/authService';
import { setCredentials } from '../store/authSlice';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await login(email, password);
      const token = data.token;
      const decoded: Record<string, unknown> = jwtDecode(token);
      const emailClaim = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress';
      const roleClaim = 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role';
      const userEmail = (decoded[emailClaim] as string) || (decoded['email'] as string) || email;
      const rawRole = decoded[roleClaim] || decoded['role'];
      const roles = Array.isArray(rawRole)
        ? (rawRole as string[])
        : [rawRole as string].filter(Boolean);
      dispatch(setCredentials({ token, email: userEmail, roles }));
      navigate('/');
    } catch {
      setError('Email ou mot de passe incorrect.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 20,
    }}>
      <div style={{
        background: 'white',
        borderRadius: 16,
        padding: 40,
        width: 400,
        maxWidth: '100%',
        boxShadow: '0 25px 60px rgba(0,0,0,0.4)',
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 56, height: 56,
            background: '#2563eb',
            borderRadius: 14,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 28, margin: '0 auto 16px',
          }}>
            🌐
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>
            GlobalTrade Connect
          </h1>
          <p style={{ color: '#64748b', fontSize: 14 }}>Connectez-vous à votre compte</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              placeholder="votre@email.com"
              style={{
                width: '100%', padding: '10px 14px',
                border: '1px solid #e2e8f0', borderRadius: 8,
                fontSize: 14, outline: 'none', background: '#f8fafc',
                boxSizing: 'border-box', color: '#0f172a',
              }}
            />
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
              Mot de passe
            </label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              style={{
                width: '100%', padding: '10px 14px',
                border: '1px solid #e2e8f0', borderRadius: 8,
                fontSize: 14, outline: 'none', background: '#f8fafc',
                boxSizing: 'border-box', color: '#0f172a',
              }}
            />
          </div>

          {error && (
            <div style={{
              background: '#fef2f2', border: '1px solid #fca5a5',
              color: '#dc2626', padding: '10px 14px',
              borderRadius: 8, fontSize: 13, marginBottom: 16,
            }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%', padding: '11px',
              background: loading ? '#93c5fd' : '#2563eb',
              color: 'white', border: 'none',
              borderRadius: 8, fontSize: 14, fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'background 0.15s',
            }}
          >
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        {/* Quick access dev button */}
        <div style={{
          marginTop: 20, padding: 12,
          background: '#f8fafc', borderRadius: 8,
          border: '1px solid #e2e8f0',
        }}>
          <p style={{ fontSize: 11, color: '#94a3b8', marginBottom: 8, textAlign: 'center' }}>
            Accès rapide (développement)
          </p>
          <button
            onClick={() => { setEmail('admin@globaltrade.ma'); setPassword('Admin@1234'); }}
            style={{
              width: '100%', padding: '7px',
              background: '#f1f5f9', border: '1px solid #e2e8f0',
              borderRadius: 6, fontSize: 12, color: '#475569',
              cursor: 'pointer',
            }}
          >
            👤 Admin — admin@globaltrade.ma
          </button>
        </div>
      </div>
    </div>
  );
}
