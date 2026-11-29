import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

// Attach token automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// On 401 clear storage and redirect to login.
// Skip redirect on the login request itself — wrong password should show a toast, not reload.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const isLoginRequest = err.config?.url?.includes('/auth/login');
    if (err.response?.status === 401 && !isLoginRequest) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  // register route was removed from the backend — staff accounts
  // are created by admins through /api/users (admin-only routes).
};

// ── Books ─────────────────────────────────────────────
export const booksAPI = {
  getAll:  (params)   => api.get('/books', { params }),
  create:  (data)     => api.post('/books', data),
  update:  (id, data) => api.put(`/books/${id}`, data),
  delete:  (id)       => api.delete(`/books/${id}`),
};

// ── Members ───────────────────────────────────────────
export const membersAPI = {
  getAll:  (params)   => api.get('/members', { params }),
  create:  (data)     => api.post('/members', data),
  update:  (id, data) => api.put(`/members/${id}`, data),
  delete:  (id)       => api.delete(`/members/${id}`),
};

// ── Categories ────────────────────────────────────────
export const categoriesAPI = {
  getAll:  ()         => api.get('/categories'),
  create:  (data)     => api.post('/categories', data),
  update:  (id, data) => api.put(`/categories/${id}`, data),
  delete:  (id)       => api.delete(`/categories/${id}`),
};

// ── Issues ────────────────────────────────────────────
export const issuesAPI = {
  getAll:     (params) => api.get('/issue/issued-books', { params }),
  issueBook:  (data)   => api.post('/issue/issue-book', data),
  returnBook: (data)   => api.post('/issue/return-book', data),
};

// ── Dashboard ─────────────────────────────────────────
export const dashboardAPI = {
  getStats:        () => api.get('/dashboard'),
  getRecentIssues: () => api.get('/dashboard/recent-issues'),
  getOverdue:      () => api.get('/dashboard/overdue'),
};

export default api;
