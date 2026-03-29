import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../store/store';
import { logout } from '../store/authSlice';
import ToastContainer from './Toast';

const NAV_ITEMS = [
  { path: '/',          label: 'Tableau de bord', icon: '◉', roles: ['Admin', 'Exporter'] },
  { path: '/orders',    label: 'Commandes',        icon: '📋', roles: ['Admin', 'Exporter'] },
  { path: '/clients',   label: 'Clients',          icon: '👥', roles: ['Admin', 'Exporter'] },
  { path: '/transport', label: 'Transport',        icon: '🚢', roles: ['Admin', 'Exporter'] },
  { path: '/users',     label: 'Utilisateurs',     icon: '🛡',  roles: ['Admin'] },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s: RootState) => s.auth);
  const isAdmin = user?.roles?.includes('Admin') ?? false;

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const visibleItems = NAV_ITEMS.filter(item =>
    item.roles.some(r => user?.roles?.includes(r))
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh', width: '100%' }}>
      {/* Sidebar */}
      <aside style={{
        width: 240,
        minHeight: '100vh',
        background: '#0f172a',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        position: 'fixed',
        top: 0, left: 0, bottom: 0,
        zIndex: 100,
      }}>
        {/* Logo */}
        <div style={{ padding: '24px 20px 20px', borderBottom: '1px solid #1e293b' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 32, height: 32,
              background: '#2563eb',
              borderRadius: 8,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 16, flexShrink: 0,
            }}>
              🌐
            </div>
            <div>
              <div style={{ color: 'white', fontWeight: 700, fontSize: 13, lineHeight: 1.2 }}>GlobalTrade</div>
              <div style={{ color: '#64748b', fontSize: 11 }}>Connect</div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, padding: '12px 0', overflowY: 'auto' }}>
          {visibleItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 20px',
                color: isActive ? 'white' : '#94a3b8',
                background: isActive ? '#1e3a5f' : 'transparent',
                borderLeft: isActive ? '3px solid #2563eb' : '3px solid transparent',
                fontSize: 13,
                fontWeight: isActive ? 600 : 400,
                transition: 'all 0.15s',
                textDecoration: 'none',
              })}
            >
              <span style={{ fontSize: 16, width: 20, textAlign: 'center', flexShrink: 0 }}>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* User info + logout */}
        <div style={{ padding: '16px 20px', borderTop: '1px solid #1e293b' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <div style={{
              width: 32, height: 32,
              background: isAdmin ? '#92400e' : '#166534',
              borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 14, color: 'white', fontWeight: 700, flexShrink: 0,
            }}>
              {user?.email?.[0]?.toUpperCase() ?? '?'}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                color: '#e2e8f0', fontSize: 12, fontWeight: 500,
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}>
                {user?.email}
              </div>
              <div style={{ color: isAdmin ? '#fbbf24' : '#34d399', fontSize: 11, marginTop: 1 }}>
                {isAdmin ? 'Administrateur' : 'Exportateur'}
              </div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            style={{
              width: '100%',
              padding: '8px 12px',
              background: '#1e293b',
              color: '#94a3b8',
              border: '1px solid #334155',
              borderRadius: 6,
              fontSize: 12,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              cursor: 'pointer',
              transition: 'background 0.15s',
            }}
          >
            ⇠ Déconnexion
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, marginLeft: 240, minHeight: '100vh', background: '#f1f5f9' }}>
        {children}
      </main>

      <ToastContainer />
    </div>
  );
}
