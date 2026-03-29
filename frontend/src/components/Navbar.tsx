import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../store/authSlice';
import type { RootState } from '../store/store';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state.auth.user);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <nav style={{ padding: '1rem', background: '#1a1a2e', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>GlobalTrade Connect</span>
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <span>{user?.email}</span>
        <button onClick={handleLogout} style={{ cursor: 'pointer', padding: '0.4rem 1rem' }}>Logout</button>
      </div>
    </nav>
  );
}
