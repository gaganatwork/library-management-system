import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

// Attach token automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// On 401, clear storage and redirect to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────
export const authAPI = {
  login:    (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  me:       ()     => api.get('/auth/me'),
};

// ── Books ─────────────────────────────────────────────
export const booksAPI = {
  getAll:  (params) => api.get('/books', { params }),
  getOne:  (id)     => api.get(`/books/${id}`),
  create:  (data)   => api.post('/books', data),          // FormData for upload
  update:  (id, data) => api.put(`/books/${id}`, data),   // FormData for upload
  delete:  (id)     => api.delete(`/books/${id}`),
};

// ── Members ───────────────────────────────────────────
export const membersAPI = {
  getAll:  (params) => api.get('/members', { params }),
  getOne:  (id)     => api.get(`/members/${id}`),
  create:  (data)   => api.post('/members', data),
  update:  (id, data) => api.put(`/members/${id}`, data),
  delete:  (id)     => api.delete(`/members/${id}`),
};

// ── Categories ────────────────────────────────────────
export const categoriesAPI = {
  getAll:  ()       => api.get('/categories'),
  getOne:  (id)     => api.get(`/categories/${id}`),
  create:  (data)   => api.post('/categories', data),
  update:  (id, data) => api.put(`/categories/${id}`, data),
  delete:  (id)     => api.delete(`/categories/${id}`),
};

// ── Issues ────────────────────────────────────────────
export const issuesAPI = {
  getAll:    (params) => api.get('/issue/issued-books', { params }),
  getOne:    (id)     => api.get(`/issue/issued-books/${id}`),
  issueBook: (data)   => api.post('/issue/issue-book', data),
  returnBook:(data)   => api.post('/issue/return-book', data),
};

// ── Dashboard ─────────────────────────────────────────
export const dashboardAPI = {
  getStats:       () => api.get('/dashboard'),
  getRecentIssues:() => api.get('/dashboard/recent-issues'),
  getOverdue:     () => api.get('/dashboard/overdue'),
};

export default api;
