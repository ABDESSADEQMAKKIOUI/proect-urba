const STATUS_MAP: Record<string, { label: string; bg: string; color: string }> = {
  Draft:      { label: 'Brouillon',  bg: '#f1f5f9', color: '#64748b' },
  Validated:  { label: 'Validé',     bg: '#eff6ff', color: '#2563eb' },
  InProgress: { label: 'En cours',   bg: '#fffbeb', color: '#d97706' },
  Shipped:    { label: 'Expédié',    bg: '#f0fdf4', color: '#16a34a' },
  Cancelled:  { label: 'Annulé',     bg: '#fef2f2', color: '#dc2626' },
};

export default function StatusBadge({ status }: { status: string }) {
  const s = STATUS_MAP[status] ?? { label: status, bg: '#f1f5f9', color: '#64748b' };
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      padding: '3px 10px',
      borderRadius: 20,
      fontSize: 12,
      fontWeight: 600,
      background: s.bg,
      color: s.color,
      whiteSpace: 'nowrap',
    }}>
      {s.label}
    </span>
  );
}
