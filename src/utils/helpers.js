/**
 * utils/helpers.js
 * Shared formatting and utility functions used across the dashboard.
 */

export const fmt      = (n) => typeof n === 'number' ? n.toLocaleString('en-NG') : (n ?? '—')
export const fmtNaira = (n) => typeof n === 'number' ? `₦${n.toLocaleString('en-NG')}` : '—'

export const fmtDate  = (d) =>
  d ? new Date(d).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'

export const fmtTime  = (d) =>
  d ? new Date(d).toLocaleString('en-NG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—'

export const timeAgo  = (d) => {
  if (!d) return '—'
  const s = Math.floor((Date.now() - new Date(d)) / 1000)
  if (s < 60)    return 'just now'
  if (s < 3600)  return `${Math.floor(s / 60)}m ago`
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`
  return `${Math.floor(s / 86400)}d ago`
}

/** Build URLSearchParams string, stripping empty/null/undefined values */
export const buildQS = (params = {}) => {
  const filtered = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)
  )
  const qs = new URLSearchParams(filtered).toString()
  return qs ? `?${qs}` : ''
}

/** Chart palette — used for pie/bar charts */
export const CHART_COLORS = [
  '#8b7355', '#c4a882', '#6d5a43', '#d4b896',
  '#4a3d2d', '#e8d5bc', '#9e8466', '#b89878',
]
