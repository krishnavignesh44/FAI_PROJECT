const API_BASE = '/api';

export function getToken() {
  return localStorage.getItem('cc_token');
}

export function setToken(token) {
  if (token) localStorage.setItem('cc_token', token);
  else localStorage.removeItem('cc_token');
}

async function request(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  // Auth
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request('/auth/me'),
  updateProfile: (body) => request('/auth/profile', { method: 'PUT', body: JSON.stringify(body) }),

  // Dashboard & Analytics
  getDashboard: () => request('/dashboard'),
  getAnalytics: () => request('/analytics'),

  // Resources
  getResourceMeta: () => request('/resources/meta'),
  getResources: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)
    ).toString();
    return request(`/resources${qs ? `?${qs}` : ''}`);
  },
  getResourceDetail: (id) => request(`/resources/${id}`),
  createResource: (body) => request('/resources', { method: 'POST', body: JSON.stringify(body) }),
  updateResource: (id, body) => request(`/resources/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteResource: (id) => request(`/resources/${id}`, { method: 'DELETE' }),

  // Bookings
  getBookings: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/bookings${qs ? `?${qs}` : ''}`);
  },
  createBooking: (body) => request('/bookings', { method: 'POST', body: JSON.stringify(body) }),
  updateBookingStatus: (id, body) =>
    request(`/bookings/${id}/status`, { method: 'PATCH', body: JSON.stringify(body) }),

  // Feedback
  submitFeedback: (body) => request('/feedback', { method: 'POST', body: JSON.stringify(body) }),

  // Notifications
  getNotifications: () => request('/notifications'),
  markNotifRead: (id) => request(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllNotifsRead: () => request('/notifications/read-all', { method: 'PATCH' }),

  // AI Agent & 9 FAI Modules
  getAgentInfo: () => request('/ai/agent-info'),
  recommend: (body) => request('/ai/recommend', { method: 'POST', body: JSON.stringify(body) }),
  runBFS: (body) => request('/ai/bfs', { method: 'POST', body: JSON.stringify(body) }),
  runAStar: (body) => request('/ai/astar', { method: 'POST', body: JSON.stringify(body) }),
  runCSP: (body) => request('/ai/csp', { method: 'POST', body: JSON.stringify(body) }),
  runInference: (body) => request('/ai/inference', { method: 'POST', body: JSON.stringify(body) }),
  getKnowledgeBase: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)
    ).toString();
    return request(`/ai/knowledge-base${qs ? `?${qs}` : ''}`);
  },
  runPlanning: (body) => request('/ai/planning', { method: 'POST', body: JSON.stringify(body) }),
  runBayesian: (body) => request('/ai/bayesian', { method: 'POST', body: JSON.stringify(body) }),
  runDecisionTree: (body) => request('/ai/decision-tree', { method: 'POST', body: JSON.stringify(body) }),
  addLearningSample: (body) =>
    request('/ai/learning-data', { method: 'POST', body: JSON.stringify(body) }),
  chat: (message) => request('/ai/chat', { method: 'POST', body: JSON.stringify({ message }) }),

  // Admin
  getUsers: () => request('/admin/users'),
  updateUserRole: (id, role) =>
    request(`/admin/users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) }),
  addKBEntry: (body) => request('/admin/kb', { method: 'POST', body: JSON.stringify(body) }),
  deleteKBEntry: (id) => request(`/admin/kb/${id}`, { method: 'DELETE' }),
};
