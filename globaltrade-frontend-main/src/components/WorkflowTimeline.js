import React from 'react';
import { WORKFLOW_STEPS, STATUS_COLOR } from '../data/mockData';

const ACTOR_COLOR = {
  'Client':      '#4d9fff',
  'Exportateur': '#3dffa0',
  'Système':     '#ffb84d',
  'Transitaire': '#ffb84d',
};

export function StatusBadge({ status }) {
  return <span className={`badge ${STATUS_COLOR[status] || ''}`}>{status}</span>;
}

export function WorkflowTimeline({ demand }) {
  const currentIdx = WORKFLOW_STEPS.findIndex(s => s.key === demand.status);
  const pct = currentIdx <= 0 ? 0 : (currentIdx / (WORKFLOW_STEPS.length - 1)) * 100;

  return (
    <div style={{ padding: '8px 0 16px' }}>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'flex-start' }}>
        {/* base line */}
        <div style={{ position: 'absolute', top: 13, left: 14, right: 14, height: 2, background: 'var(--border)', zIndex: 0 }} />
        {/* progress line */}
        <div style={{ position: 'absolute', top: 13, left: 14, height: 2, zIndex: 1, background: 'var(--accent)', width: `calc(${pct}% - 14px)`, transition: 'width 0.4s ease' }} />

        {WORKFLOW_STEPS.map((step, i) => {
          const done   = i < currentIdx;
          const active = i === currentIdx;
          const color  = ACTOR_COLOR[step.actor];
          return (
            <div key={step.key} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 2 }}>
              <div style={{
                width: 26, height: 26, borderRadius: '50%', marginBottom: 6,
                background: done ? 'var(--accent)' : active ? color : 'var(--bg-3)',
                border: `2px solid ${done ? 'var(--accent)' : active ? color : 'var(--border-strong)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11, fontWeight: 700,
                color: done ? '#0b0e14' : active ? color : 'var(--text-faint)',
                boxShadow: active ? `0 0 0 4px ${color}22` : 'none',
                transition: 'all 0.3s',
                flexShrink: 0,
              }}>
                {done ? '✓' : i + 1}
              </div>
              <div style={{ fontSize: 10, fontWeight: 600, color: active ? color : done ? 'var(--text-muted)' : 'var(--text-faint)', textAlign: 'center', lineHeight: 1.3, maxWidth: 68 }}>
                {step.label}
              </div>
              <div style={{ fontSize: 9, color: step.actor === 'Système' ? 'var(--warn)' : 'var(--text-faint)', marginTop: 2, fontWeight: 700, letterSpacing: 0.3 }}>
                {step.actor}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
