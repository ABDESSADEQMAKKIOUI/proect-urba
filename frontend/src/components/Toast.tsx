import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../store/store';
import { removeToast } from '../store/uiSlice';

export default function ToastContainer() {
  const toasts = useSelector((s: RootState) => s.ui.toasts);
  const dispatch = useDispatch();

  return (
    <div style={{
      position: 'fixed', top: 20, right: 20, zIndex: 9999,
      display: 'flex', flexDirection: 'column', gap: 8,
      pointerEvents: 'none',
    }}>
      {toasts.map(t => (
        <ToastItem
          key={t.id}
          id={t.id}
          message={t.message}
          type={t.type}
          onRemove={() => dispatch(removeToast(t.id))}
        />
      ))}
    </div>
  );
}

interface ToastItemProps {
  id: string;
  message: string;
  type: string;
  onRemove: () => void;
}

function ToastItem({ id, message, type, onRemove }: ToastItemProps) {
  useEffect(() => {
    const timer = setTimeout(onRemove, 4000);
    return () => clearTimeout(timer);
  }, [id, onRemove]);

  const colors: Record<string, { bg: string; border: string; icon: string }> = {
    success: { bg: '#f0fdf4', border: '#16a34a', icon: '✓' },
    error:   { bg: '#fef2f2', border: '#dc2626', icon: '✕' },
    warning: { bg: '#fffbeb', border: '#d97706', icon: '⚠' },
    info:    { bg: '#eff6ff', border: '#2563eb', icon: 'ℹ' },
  };
  const c = colors[type] ?? colors.info;

  return (
    <div
      onClick={onRemove}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        background: c.bg,
        border: `1px solid ${c.border}`,
        borderRadius: 8,
        padding: '12px 16px',
        minWidth: 280, maxWidth: 380,
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        cursor: 'pointer',
        pointerEvents: 'all',
        animation: 'slideIn 0.2s ease',
      }}
    >
      <span style={{ fontSize: 16, color: c.border, fontWeight: 'bold', flexShrink: 0 }}>{c.icon}</span>
      <span style={{ fontSize: 14, color: '#0f172a', flex: 1, lineHeight: 1.4 }}>{message}</span>
    </div>
  );
}
