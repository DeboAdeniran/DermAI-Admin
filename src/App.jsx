import { useState, useEffect } from 'react'
import AdminDashboard from './AdminDashboard.jsx'
import LoginPage from './pages/LoginPage.jsx'
import adminApi, { getAdminUser, getToken, clearSession } from './api/adminApi.js'

export default function App() {
  const [user, setUser]         = useState(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    const token = getToken()
    if (!token) { setChecking(false); return }

    adminApi.me()
      .then(res => setUser(res.user))
      .catch(() => { clearSession(); setUser(null) })
      .finally(() => setChecking(false))
  }, [])

  const handleLogin  = (u) => setUser(u)
  const handleLogout = () => { clearSession(); setUser(null) }

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center"
        style={{ background: 'var(--bg-base)' }}>
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #8b7355, #6d5a43)' }}>
            <span className="text-white text-lg">⚡</span>
          </div>
          <div className="w-5 h-5 border-2 border-[#8b7355]/40 border-t-[#8b7355] rounded-full animate-spin" />
        </div>
      </div>
    )
  }

  if (!user) return <LoginPage onLogin={handleLogin} />

  return <AdminDashboard user={user} onLogout={handleLogout} />
}
