const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const getToken = () => localStorage.getItem('gt_token');

const authHeaders = () => ({
  'Content-Type': 'application/json',
  ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
});

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { ...authHeaders(), ...(options.headers || {}) },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message || `HTTP ${res.status}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  // ── Auth ───────────────────────────────────────────────────────────────────
  login: (email, password) =>
    request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  me: () => request('/api/auth/me'),

  // ── Products ───────────────────────────────────────────────────────────────
  getProducts: () => request('/api/products'),

  // ── Demands (exportateur / admin) ─────────────────────────────────────────
  getDemands: () => request('/api/demands'),

  // ── Demands (client — own demands) ────────────────────────────────────────
  getMyDemands: () => request('/api/demands/my'),

  // ── Demands (transitaire — pending quotes only) ────────────────────────────
  getPendingQuotes: () => request('/api/demands/pending-quotes'),

  // ── Demands (transitaire — all routed through them) ───────────────────────
  getTransitaireDemands: () => request('/api/demands/for-transitaire'),

  // ── Demand CRUD ────────────────────────────────────────────────────────────
  createDemand: (data) =>
    request('/api/demands', { method: 'POST', body: JSON.stringify(data) }),

  // ── Workflow actions ───────────────────────────────────────────────────────
  verifyStock: (id) =>
    request(`/api/demands/${id}/verify-stock`, { method: 'POST' }),

  submitFreight: (id, freightPrice) =>
    request(`/api/demands/${id}/submit-freight`, {
      method: 'POST',
      body: JSON.stringify({ freightPrice }),
    }),

  sendOffer: (id) =>
    request(`/api/demands/${id}/send-offer`, { method: 'POST' }),

  confirmOrder: (id) =>
    request(`/api/demands/${id}/confirm`, { method: 'POST' }),

  shipOrder: (id) =>
    request(`/api/demands/${id}/ship`, { method: 'POST' }),
};
