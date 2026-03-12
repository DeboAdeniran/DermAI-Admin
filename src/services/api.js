/**
 * services/api.js
 * ─────────────────────────────────────────────────────────────────
 * All HTTP calls for the DermAI Admin dashboard.
 * Reads JWT from localStorage key "dermAI_token" — the same key
 * used by the main DermAI app, so a logged-in admin can navigate
 * directly to this app without re-authenticating.
 *
 * Base URL: VITE_API_URL env var or http://localhost:5000/api
 * All admin routes hit /api/admin/* (protected by protect + requireAdmin)
 * ─────────────────────────────────────────────────────────────────
 */

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

// ─── Token helpers ────────────────────────────────────────────────
export const getToken    = ()  => localStorage.getItem('dermAI_token')
export const setToken    = (t) => localStorage.setItem('dermAI_token', t)
export const removeToken = ()  => localStorage.removeItem('dermAI_token')

export const saveUser   = (u) => localStorage.setItem('dermAI_user', JSON.stringify(u))
export const getUser    = ()  => { try { return JSON.parse(localStorage.getItem('dermAI_user')) } catch { return null } }
export const removeUser = ()  => localStorage.removeItem('dermAI_user')
export const clearSession = () => { removeToken(); removeUser() }

// ─── Core fetch wrapper ───────────────────────────────────────────
async function request(endpoint, options = {}) {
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
    body: isFormData
      ? options.body
      : options.body
      ? JSON.stringify(options.body)
      : undefined,
  })

  // Silent token refresh on 401
  if (res.status === 401 && !options._retry) {
    try {
      const rRes = await fetch(`${BASE_URL}/auth/refresh-token`, {
        method: 'POST', credentials: 'include',
      })
      if (rRes.ok) {
        const rData = await rRes.json()
        setToken(rData.accessToken)
        return request(endpoint, { ...options, _retry: true })
      }
    } catch (_) { /* ignore */ }
    clearSession()
    window.location.href = '/login'
    throw new Error('Session expired.')
  }

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.message || 'Request failed')
    err.status = res.status
    err.data = data
    throw err
  }
  return data
}

// ─── Auth (for admin login page) ─────────────────────────────────
export const authApi = {
  login:  ({ email, password }) =>
    request('/auth/login', { method: 'POST', body: { email, password } }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  getMe:  () => request('/auth/me'),
}

// ─── Admin: Dashboard overview ────────────────────────────────────
// GET /api/admin/dashboard
export const dashboardApi = {
  getStats: () => request('/admin/dashboard'),
}

// ─── Admin: User management ───────────────────────────────────────
// GET    /api/admin/users
// GET    /api/admin/users/:id
// PATCH  /api/admin/users/:id/toggle
// PATCH  /api/admin/users/:id/toggle-admin
// DELETE /api/admin/users/:id
export const usersApi = {
  getAll: (params = {}) => {
    const qs = buildQS(params)
    return request(`/admin/users${qs}`)
  },
  getById:     (id) => request(`/admin/users/${id}`),
  toggle:      (id) => request(`/admin/users/${id}/toggle`,       { method: 'PATCH' }),
  toggleAdmin: (id) => request(`/admin/users/${id}/toggle-admin`, { method: 'PATCH' }),
  delete:      (id) => request(`/admin/users/${id}`,              { method: 'DELETE' }),
}

// ─── Admin: Product management ────────────────────────────────────
// GET    /api/admin/products
// GET    /api/admin/products/:id
// POST   /api/admin/products          (uploadProductImage.single('image'))
// PUT    /api/admin/products/:id      (uploadProductImage.single('image'))
// DELETE /api/admin/products/:id
// PATCH  /api/admin/products/:id/toggle
// POST   /api/admin/products/bulk/toggle
// POST   /api/admin/products/bulk/delete
export const productsApi = {
  getAll:      (params = {}) => request(`/admin/products${buildQS(params)}`),
  getById:     (id)          => request(`/admin/products/${id}`),
  create:      (data)        => request('/admin/products',          { method: 'POST',   body: data }),
  update:      (id, data)    => request(`/admin/products/${id}`,    { method: 'PUT',    body: data }),
  delete:      (id)          => request(`/admin/products/${id}`,    { method: 'DELETE' }),
  toggle:      (id)          => request(`/admin/products/${id}/toggle`, { method: 'PATCH' }),
  bulkToggle:  (ids, isActive) => request('/admin/products/bulk/toggle', { method: 'POST', body: { ids, isActive } }),
  bulkDelete:  (ids)           => request('/admin/products/bulk/delete', { method: 'POST', body: { ids } }),
}

// ─── Admin: Article management ────────────────────────────────────
// GET    /api/admin/articles
// GET    /api/admin/articles/:id
// POST   /api/admin/articles
// PUT    /api/admin/articles/:id
// PATCH  /api/admin/articles/:id/toggle-publish
// DELETE /api/admin/articles/:id
export const articlesApi = {
  getAll:         (params = {}) => request(`/admin/articles${buildQS(params)}`),
  getById:        (id)          => request(`/admin/articles/${id}`),
  create:         (data)        => request('/admin/articles',          { method: 'POST',   body: data }),
  update:         (id, data)    => request(`/admin/articles/${id}`,    { method: 'PUT',    body: data }),
  togglePublish:  (id)          => request(`/admin/articles/${id}/toggle-publish`, { method: 'PATCH' }),
  delete:         (id)          => request(`/admin/articles/${id}`,    { method: 'DELETE' }),
}

// ─── Admin: Analysis management ───────────────────────────────────
// GET    /api/admin/analyses
// DELETE /api/admin/analyses/:id
export const analysesApi = {
  getAll:  (params = {}) => request(`/admin/analyses${buildQS(params)}`),
  delete:  (id)          => request(`/admin/analyses/${id}`, { method: 'DELETE' }),
}

// ─── Admin: Broadcast notifications ──────────────────────────────
// POST /api/admin/notifications/broadcast
// GET  /api/admin/notifications/history
export const broadcastApi = {
  send:       (data) => request('/admin/notifications/broadcast', { method: 'POST', body: data }),
  getHistory: ()     => request('/admin/notifications/history'),
}

// ─── Admin: Scraper control ───────────────────────────────────────
// GET  /api/admin/scraper/status
// POST /api/admin/scraper/run
export const scraperApi = {
  getStatus: ()         => request('/admin/scraper/status'),
  run:       (maxPages) => request('/admin/scraper/run', { method: 'POST', body: { maxPages } }),
}

// ─── Helpers ──────────────────────────────────────────────────────
function buildQS(params) {
  const filtered = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)
  )
  const qs = new URLSearchParams(filtered).toString()
  return qs ? `?${qs}` : ''
}
