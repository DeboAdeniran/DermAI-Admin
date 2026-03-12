const BASE_URL = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) || 'http://localhost:5000/api'

// ── Separate storage keys from the main app so sessions don't bleed ───────────
export const TOKEN_KEY = 'dermAI_admin_token'
export const USER_KEY  = 'dermAI_admin_user'

export const getToken     = () => localStorage.getItem(TOKEN_KEY)
export const getAdminUser = () => { try { return JSON.parse(localStorage.getItem(USER_KEY)) } catch { return null } }
export const saveSession  = (token, user) => { localStorage.setItem(TOKEN_KEY, token); localStorage.setItem(USER_KEY, JSON.stringify(user)) }
export const clearSession = () => { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY) }

async function adminRequest(endpoint, options = {}) {
  const token = getToken()
  const isFormData = options.body instanceof FormData
  const headers = {
    ...(!isFormData && options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    credentials: 'include',
    ...options,
    headers,
    body: isFormData ? options.body : options.body ? JSON.stringify(options.body) : undefined,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.message || 'Request failed')
    err.status = res.status
    err.data = data
    throw err
  }
  return data
}

const buildQs = (params) =>
  new URLSearchParams(
    Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined))
  ).toString()

const adminApi = {
  // ── Auth ─────────────────────────────────────────────────────────────────────
  login:  (email, password) =>
    adminRequest('/admin/auth/login', { method: 'POST', body: { email, password } }),
  signup: (name, email, password, adminSecret) =>
    adminRequest('/admin/auth/signup', { method: 'POST', body: { name, email, password, adminSecret } }),
  me: () => adminRequest('/admin/auth/me'),

  // ── Dashboard ─────────────────────────────────────────────────────────────────
  getDashboard: () => adminRequest('/admin/dashboard'),

  // ── Users ─────────────────────────────────────────────────────────────────────
  getUsers:      (p = {}) => { const qs = buildQs(p); return adminRequest(`/admin/users${qs ? `?${qs}` : ''}`) },
  getUserDetail: (id)     => adminRequest(`/admin/users/${id}`),
  toggleUser:    (id)     => adminRequest(`/admin/users/${id}/toggle`,        { method: 'PATCH' }),
  toggleAdmin:   (id)     => adminRequest(`/admin/users/${id}/toggle-admin`,  { method: 'PATCH' }),
  deleteUser:    (id)     => adminRequest(`/admin/users/${id}`,               { method: 'DELETE' }),

  // ── Products ──────────────────────────────────────────────────────────────────
  getProducts:        (p = {}) => { const qs = buildQs(p); return adminRequest(`/admin/products${qs ? `?${qs}` : ''}`) },
  getProductById:     (id)     => adminRequest(`/admin/products/${id}`),
  createProduct:      (data)   => adminRequest('/admin/products',                { method: 'POST',   body: data }),
  updateProduct:      (id, d)  => adminRequest(`/admin/products/${id}`,          { method: 'PUT',    body: d }),
  deleteProduct:      (id)     => adminRequest(`/admin/products/${id}`,          { method: 'DELETE' }),
  toggleProduct:      (id)     => adminRequest(`/admin/products/${id}/toggle`,   { method: 'PATCH' }),
  bulkToggleProducts: (ids, a) => adminRequest('/admin/products/bulk/toggle',    { method: 'POST',   body: { ids, isActive: a } }),
  bulkDeleteProducts: (ids)    => adminRequest('/admin/products/bulk/delete',    { method: 'POST',   body: { ids } }),

  // ── Articles ──────────────────────────────────────────────────────────────────
  getArticles:          (p = {}) => { const qs = buildQs(p); return adminRequest(`/admin/articles${qs ? `?${qs}` : ''}`) },
  getArticleById:       (id)     => adminRequest(`/admin/articles/${id}`),
  createArticle:        (data)   => adminRequest('/admin/articles',                       { method: 'POST',  body: data }),
  updateArticle:        (id, d)  => adminRequest(`/admin/articles/${id}`,                 { method: 'PUT',   body: d }),
  toggleArticlePublish: (id)     => adminRequest(`/admin/articles/${id}/toggle-publish`,  { method: 'PATCH' }),
  deleteArticle:        (id)     => adminRequest(`/admin/articles/${id}`,                 { method: 'DELETE' }),

  // ── Analyses ──────────────────────────────────────────────────────────────────
  getAnalyses:    (p = {}) => { const qs = buildQs(p); return adminRequest(`/admin/analyses${qs ? `?${qs}` : ''}`) },
  deleteAnalysis: (id)     => adminRequest(`/admin/analyses/${id}`, { method: 'DELETE' }),

  // ── Notifications ─────────────────────────────────────────────────────────────
  broadcast:           (data) => adminRequest('/admin/notifications/broadcast', { method: 'POST', body: data }),
  getBroadcastHistory: ()     => adminRequest('/admin/notifications/history'),

  // ── Scraper ───────────────────────────────────────────────────────────────────
  getScraperStatus: ()      => adminRequest('/admin/scraper/status'),
  runScraper:       (pages) => adminRequest('/admin/scraper/run', { method: 'POST', body: { maxPages: pages } }),
}

export default adminApi
