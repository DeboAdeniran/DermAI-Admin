import { useState, useEffect } from 'react'
import {
  LayoutDashboard, Users, ShoppingBag, BookOpen, BarChart2,
  Megaphone, Database, Zap, Shield, ChevronRight, LogOut,
  X, Sun, Moon, Menu,
} from 'lucide-react'
import { useTheme } from '../../context/ThemeContext.jsx'

const NAV_ITEMS = [
  { id: 'overview',  label: 'Overview',  icon: LayoutDashboard },
  { id: 'users',     label: 'Users',     icon: Users },
  { id: 'products',  label: 'Products',  icon: ShoppingBag },
  { id: 'articles',  label: 'Articles',  icon: BookOpen },
  { id: 'analyses',  label: 'Analyses',  icon: BarChart2 },
  { id: 'broadcast', label: 'Broadcast', icon: Megaphone },
  { id: 'scraper',   label: 'Scraper',   icon: Database },
]

// ── Mobile hamburger button — rendered outside the sidebar ───────────────────
export function MobileMenuButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="md:hidden flex items-center justify-center w-9 h-9 rounded-xl"
      style={{ background: 'var(--bg-muted)', color: 'var(--text-muted)' }}
    >
      <Menu size={18} />
    </button>
  )
}

export default function Sidebar({ active, onNav, collapsed, onToggle, adminUser, onLogout }) {
  const { isDark, toggle: toggleTheme } = useTheme()
  const [mobileOpen, setMobileOpen] = useState(false)

  // Close mobile drawer when navigating
  const handleNav = (id) => {
    onNav(id)
    setMobileOpen(false)
  }

  // Close on outside click
  useEffect(() => {
    if (!mobileOpen) return
    const handler = (e) => {
      if (!e.target.closest('#admin-sidebar')) setMobileOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [mobileOpen])

  const sidebarContent = (isMobile = false) => (
    <div
      id="admin-sidebar"
      className={`flex flex-col h-full transition-all duration-300 ${
        !isMobile && collapsed ? 'w-16' : 'w-60'
      }`}
      style={{ background: 'var(--bg-sidebar)' }}
    >
      {/* Logo row */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/10">
        <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: 'linear-gradient(135deg, #8b7355, #6d5a43)' }}>
          <Zap size={16} className="text-white" />
        </div>
        {(!collapsed || isMobile) && (
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-light tracking-wide">DermAI</p>
            <p className="text-xs font-light" style={{ color: '#8b7355' }}>Admin Panel</p>
          </div>
        )}
        {/* Desktop collapse toggle */}
        {!isMobile && (
          <button onClick={onToggle}
            className="p-1.5 rounded-lg hover:bg-white/10 text-white/50 hover:text-white transition-colors shrink-0">
            <ChevronRight size={14} className={`transition-transform ${collapsed ? '' : 'rotate-180'}`} />
          </button>
        )}
        {/* Mobile close */}
        {isMobile && (
          <button onClick={() => setMobileOpen(false)}
            className="p-1.5 rounded-lg hover:bg-white/10 text-white/50 hover:text-white transition-colors">
            <X size={16} />
          </button>
        )}
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => handleNav(id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-light transition-all
              ${active === id
                ? 'bg-[#8b7355] text-white shadow-md'
                : 'text-white/60 hover:bg-white/10 hover:text-white'}`}>
            <Icon size={17} className="shrink-0" />
            {(!collapsed || isMobile) && <span>{label}</span>}
          </button>
        ))}
      </nav>

      {/* Bottom: theme toggle + user + logout */}
      <div className="px-2 pb-4 border-t border-white/10 pt-3 space-y-1">
        {/* Theme toggle */}
        <button onClick={toggleTheme}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-light transition-all text-white/50 hover:bg-white/10 hover:text-white`}>
          {isDark
            ? <Sun  size={16} className="shrink-0 text-amber-400" />
            : <Moon size={16} className="shrink-0 text-indigo-300" />}
          {(!collapsed || isMobile) && (
            <span>{isDark ? 'Light mode' : 'Dark mode'}</span>
          )}
        </button>

        {/* Admin user pill */}
        {(!collapsed || isMobile) && adminUser && (
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: 'linear-gradient(135deg, #8b7355, #6d5a43)' }}>
              <Shield size={14} className="text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-white text-xs font-light truncate">{adminUser.name}</p>
              <p className="text-[10px] font-light" style={{ color: '#8b7355' }}>Administrator</p>
            </div>
          </div>
        )}

        {/* Logout */}
        <button onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-light transition-all text-white/40 hover:bg-red-500/20 hover:text-red-400">
          <LogOut size={16} className="shrink-0" />
          {(!collapsed || isMobile) && <span>Sign out</span>}
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* ── Desktop sidebar (fixed left) ─────────────────────────────────── */}
      <aside className={`hidden md:flex fixed left-0 top-0 h-full z-40 flex-col shadow-2xl transition-all duration-300 ${collapsed ? 'w-16' : 'w-60'}`}>
        {sidebarContent(false)}
      </aside>

      {/* ── Mobile: hamburger + overlay drawer ───────────────────────────── */}
      {/* The hamburger is rendered via MobileMenuButton in the header */}
      {mobileOpen && (
        <>
          {/* Backdrop */}
          <div
            className="md:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          {/* Drawer */}
          <aside className="md:hidden fixed left-0 top-0 h-full z-50 w-60 shadow-2xl animate-fade-in">
            {sidebarContent(true)}
          </aside>
        </>
      )}

      {/* Expose mobile open fn via a globally accessible button id (used by header) */}
      <button
        id="mobile-sidebar-trigger"
        className="sr-only"
        onClick={() => setMobileOpen(true)}
        aria-label="Open menu"
      />
    </>
  )
}
