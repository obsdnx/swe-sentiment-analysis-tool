import axios from 'axios';

// In dev, Vite proxies /api → localhost:8000.
// In production, set VITE_API_URL to your deployed backend (e.g. https://omega-api.up.railway.app).
const BASE = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : '/api';

const api = axios.create({ baseURL: BASE });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const fetchCompanies  = ()               => api.get('/companies/').then(r => r.data);
export const fetchCompany    = (sym)            => api.get(`/companies/${sym}/`).then(r => r.data);
export const fetchNews       = (sym)            => api.get(`/companies/${sym}/news/`).then(r => r.data);
export const fetchHistory    = (sym, p = '1mo') => api.get(`/companies/${sym}/history/?period=${p}`).then(r => r.data);
export const searchCompanies = (q)              => api.get(`/search/?q=${encodeURIComponent(q)}`).then(r => r.data);
export const login           = (u, p)           => api.post('/auth/login/', { username: u, password: p }).then(r => r.data);
export const register        = (data)           => api.post('/auth/register/', data).then(r => r.data);

export default api;
