import { Loader, ArrowUp, ArrowDown, ChevronLeft, ChevronRight } from 'lucide-react'

// ─── Spinner ──────────────────────────────────────────────────────
export function Spinner({ size = 20, className = '' }) {
  return <Loader size={size} className={`animate-spin text-[#8b7355] ${className}`} />
}

// ─── Badge ────────────────────────────────────────────────────────
const BADGE_STYLES = {
  default: 'bg-[#8b7355]/10 text-[#8b7355]',
  green:   'bg-green-100 text-green-700',
  red:     'bg-red-100 text-red-700',
  amber:   'bg-amber-100 text-amber-700',
  blue:    'bg-blue-100 text-blue-700',
  purple:  'bg-purple-100 text-purple-700',
  rose:    'bg-rose-100 text-rose-700',
}

export function Badge({ children, color = 'default' }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-light ${BADGE_STYLES[color] || BADGE_STYLES.default}`}>
      {children}
    </span>
  )
}

// ─── StatCard ─────────────────────────────────────────────────────
const STAT_GRADIENTS = {
  default: 'from-[#8b7355] to-[#6d5a43]',
  blue:    'from-blue-500 to-blue-700',
  green:   'from-emerald-500 to-emerald-700',
  amber:   'from-amber-500 to-amber-700',
  purple:  'from-purple-500 to-purple-700',
  rose:    'from-rose-500 to-rose-700',
}

export function StatCard({ label, value, sub, icon: Icon, trend, color = 'default' }) {
  return (
    <div className={`bg-gradient-to-br ${STAT_GRADIENTS[color] || STAT_GRADIENTS.default} rounded-2xl p-5 text-white shadow-md`}>
      <div className="flex items-start justify-between mb-3">
        <p className="text-xs font-light opacity-75">{label}</p>
        <Icon size={17} className="opacity-60" />
      </div>
      <p className="text-3xl font-light mb-1 tracking-tight">{value ?? '—'}</p>
      {sub && (
        <div className="flex items-center gap-1 mt-1">
          {trend === 'up'   && <ArrowUp   size={11} className="opacity-70" />}
          {trend === 'down' && <ArrowDown size={11} className="opacity-70" />}
          <p className="text-xs font-light opacity-70">{sub}</p>
        </div>
      )}
    </div>
  )
}

// ─── EmptyState ───────────────────────────────────────────────────
export function EmptyState({ icon: Icon, title, message }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-2xl bg-[#f0ede8] flex items-center justify-center mb-4">
        <Icon size={28} className="text-[#8b7355]/40" />
      </div>
      <p className="text-base text-[#2a2420] font-light mb-1">{title}</p>
      {message && <p className="text-sm text-[#8b7355] font-light">{message}</p>}
    </div>
  )
}

// ─── Toggle ───────────────────────────────────────────────────────
export function Toggle({ checked, onChange, disabled = false }) {
  return (
    <button
      onClick={() => !disabled && onChange(!checked)}
      disabled={disabled}
      type="button"
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors
        ${checked ? 'bg-[#8b7355]' : 'bg-[#d4cfc9]'} disabled:opacity-50`}
    >
      <span className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
  )
}

// ─── Pagination ───────────────────────────────────────────────────
export function Pagination({ page, pages, onPage }) {
  if (pages <= 1) return null

  // Build visible page numbers
  const visiblePages = []
  if (pages <= 7) {
    for (let i = 1; i <= pages; i++) visiblePages.push(i)
  } else if (page <= 4) {
    for (let i = 1; i <= 7; i++) visiblePages.push(i)
  } else if (page >= pages - 3) {
    for (let i = pages - 6; i <= pages; i++) visiblePages.push(i)
  } else {
    for (let i = page - 3; i <= page + 3; i++) visiblePages.push(i)
  }

  return (
    <div className="flex items-center gap-2 justify-center mt-6">
      <button
        onClick={() => onPage(page - 1)} disabled={page <= 1}
        className="p-2 rounded-xl hover:bg-[#f0ede8] disabled:opacity-30 text-[#8b7355] transition-colors"
      >
        <ChevronLeft size={16} />
      </button>
      {visiblePages.map(p => (
        <button
          key={p} onClick={() => onPage(p)}
          className={`w-9 h-9 rounded-xl text-sm font-light transition-colors
            ${p === page ? 'bg-[#8b7355] text-white' : 'text-[#5a5450] hover:bg-[#f0ede8]'}`}
        >
          {p}
        </button>
      ))}
      <button
        onClick={() => onPage(page + 1)} disabled={page >= pages}
        className="p-2 rounded-xl hover:bg-[#f0ede8] disabled:opacity-30 text-[#8b7355] transition-colors"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  )
}
