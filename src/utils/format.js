export const fmt = (n) => typeof n === 'number' ? n.toLocaleString('en-NG') : (n ?? '—')
export const fmtNaira = (n) => typeof n === 'number' ? `₦${n.toLocaleString('en-NG')}` : '—'
export const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'
export const fmtTime = (d) => d ? new Date(d).toLocaleString('en-NG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—'
export const timeAgo = (d) => {
  if (!d) return '—'
  const s = Math.floor((Date.now() - new Date(d)) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)}m ago`
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`
  return `${Math.floor(s / 86400)}d ago`
}
