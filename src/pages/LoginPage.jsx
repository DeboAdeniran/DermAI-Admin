import { useState } from 'react'
import { Zap, Eye, EyeOff, AlertCircle, Lock } from 'lucide-react'
import adminApi, { saveSession } from '../api/adminApi.js'

export default function LoginPage({ onLogin }) {
  const [tab, setTab]     = useState('login')
  const [form, setForm]   = useState({ name: '', email: '', password: '', confirmPassword: '', adminSecret: '' })
  const [showPass, setShowPass]       = useState(false)
  const [showSecret, setShowSecret]   = useState(false)
  const [loading, setLoading]         = useState(false)
  const [error, setError]             = useState('')

  const set = (k, v) => { setForm(p => ({ ...p, [k]: v })); setError('') }

  const handleLogin = async (e) => {
    e.preventDefault()
    if (!form.email || !form.password) return setError('Email and password are required.')
    setLoading(true)
    try {
      const res = await adminApi.login(form.email.trim(), form.password)
      saveSession(res.accessToken, res.user)
      onLogin(res.user)
    } catch (err) {
      setError(err.message || 'Login failed.')
    }
    setLoading(false)
  }

  const handleSignup = async (e) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.password || !form.adminSecret)
      return setError('All fields are required.')
    if (form.password !== form.confirmPassword)
      return setError('Passwords do not match.')
    if (form.password.length < 8)
      return setError('Password must be at least 8 characters.')
    setLoading(true)
    try {
      const res = await adminApi.signup(form.name.trim(), form.email.trim(), form.password, form.adminSecret)
      saveSession(res.accessToken, res.user)
      onLogin(res.user)
    } catch (err) {
      setError(err.message || 'Signup failed.')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#1e1b18]"
      style={{ backgroundImage: 'radial-gradient(ellipse 80% 60% at 50% -20%, rgba(139,115,85,0.25), transparent)' }}>

      {/* Grain overlay */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03]"
        style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E")` }} />

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#8b7355] to-[#5a4535] shadow-2xl shadow-[#8b7355]/30 mb-4">
            <Zap size={28} className="text-white" />
          </div>
          <h1 className="text-3xl text-white font-extralight tracking-wider">DermAI</h1>
          <div className="flex items-center justify-center gap-1.5 mt-1.5">
            <Lock size={10} className="text-[#8b7355]" />
            <p className="text-[#8b7355] text-xs font-light tracking-widest uppercase">Admin Panel</p>
          </div>
        </div>

        {/* Card */}
        <div className="bg-white/[0.97] rounded-3xl shadow-2xl overflow-hidden ring-1 ring-white/10">
          {/* Tabs */}
          <div className="flex border-b border-[#f0ede8]">
            {[['login','Sign In'],['signup','Create Account']].map(([t, label]) => (
              <button key={t} onClick={() => { setTab(t); setError('') }}
                className={`flex-1 py-4 text-sm font-light transition-all relative
                  ${tab === t ? 'text-[#2a2420]' : 'text-[#b0a898] hover:text-[#5a5450]'}`}>
                {label}
                {tab === t && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-10 h-0.5 bg-gradient-to-r from-[#8b7355] to-[#c4a882] rounded-full" />
                )}
              </button>
            ))}
          </div>

          <div className="p-8">
            {error && (
              <div className="flex items-start gap-2.5 p-3.5 mb-5 bg-red-50 border border-red-200/80 rounded-2xl text-sm text-red-700 font-light animate-fade-in">
                <AlertCircle size={15} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {tab === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <Field label="Email address">
                  <input type="email" value={form.email} onChange={e => set('email', e.target.value)}
                    placeholder="admin@dermai.app" autoComplete="email"
                    className="input-base" />
                </Field>
                <Field label="Password">
                  <div className="relative">
                    <input type={showPass ? 'text' : 'password'} value={form.password} onChange={e => set('password', e.target.value)}
                      placeholder="••••••••" autoComplete="current-password"
                      className="input-base pr-11" />
                    <EyeBtn show={showPass} toggle={() => setShowPass(p => !p)} />
                  </div>
                </Field>
                <SubmitBtn loading={loading} label="Sign In" loadingLabel="Signing in…" />
                <p className="text-center text-xs text-[#b0a898] font-light pt-1">
                  Admin access only. Unauthorised attempts are logged.
                </p>
              </form>
            ) : (
              <form onSubmit={handleSignup} className="space-y-4">
                <Field label="Full name">
                  <input type="text" value={form.name} onChange={e => set('name', e.target.value)}
                    placeholder="Your name" autoComplete="name"
                    className="input-base" />
                </Field>
                <Field label="Email address">
                  <input type="email" value={form.email} onChange={e => set('email', e.target.value)}
                    placeholder="admin@dermai.app" autoComplete="email"
                    className="input-base" />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Password">
                    <div className="relative">
                      <input type={showPass ? 'text' : 'password'} value={form.password} onChange={e => set('password', e.target.value)}
                        placeholder="Min 8 chars" autoComplete="new-password"
                        className="input-base pr-11" />
                      <EyeBtn show={showPass} toggle={() => setShowPass(p => !p)} />
                    </div>
                  </Field>
                  <Field label="Confirm password">
                    <input type="password" value={form.confirmPassword} onChange={e => set('confirmPassword', e.target.value)}
                      placeholder="Re-enter" autoComplete="new-password"
                      className="input-base" />
                  </Field>
                </div>
                <Field label="Admin Secret Key"
                  hint={<>Set <code className="bg-[#f0ede8] px-1 py-0.5 rounded text-[10px]">ADMIN_SECRET</code> in your backend <code className="bg-[#f0ede8] px-1 py-0.5 rounded text-[10px]">.env</code></>}>
                  <div className="relative">
                    <input type={showSecret ? 'text' : 'password'} value={form.adminSecret} onChange={e => set('adminSecret', e.target.value)}
                      placeholder="Provided by system owner"
                      className="input-base pr-11" />
                    <EyeBtn show={showSecret} toggle={() => setShowSecret(p => !p)} />
                  </div>
                </Field>
                <SubmitBtn loading={loading} label="Create Admin Account" loadingLabel="Creating account…" />
              </form>
            )}
          </div>
        </div>

        <p className="text-center text-[#4a4540] text-xs font-light mt-5 tracking-wide">
          DermAI Admin · Restricted Access
        </p>
      </div>

      <style>{`
        .input-base {
          width: 100%;
          padding: 0.625rem 1rem;
          border-radius: 0.75rem;
          border: 1px solid #e8e6e3;
          font-size: 0.875rem;
          font-weight: 300;
          color: #2a2420;
          background: #faf9f7;
          outline: none;
          transition: border-color 0.15s;
        }
        .input-base:focus { border-color: #8b7355; }
      `}</style>
    </div>
  )
}

function Field({ label, hint, children }) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-light text-[#5a5450]">{label}</label>
      {children}
      {hint && <p className="text-[10px] text-[#b0a898] font-light">{hint}</p>}
    </div>
  )
}

function EyeBtn({ show, toggle }) {
  return (
    <button type="button" onClick={toggle}
      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#b0a898] hover:text-[#8b7355] transition-colors">
      {show ? <EyeOff size={15} /> : <Eye size={15} />}
    </button>
  )
}

function SubmitBtn({ loading, label, loadingLabel }) {
  return (
    <button type="submit" disabled={loading}
      className="w-full py-3 mt-1 bg-gradient-to-r from-[#8b7355] to-[#6d5a43] text-white rounded-xl text-sm font-light
        hover:shadow-lg hover:shadow-[#8b7355]/30 transition-all disabled:opacity-60 flex items-center justify-center gap-2">
      {loading && <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />}
      {loading ? loadingLabel : label}
    </button>
  )
}
