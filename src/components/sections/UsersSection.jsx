import { useState, useEffect, useCallback, useRef } from 'react'
import { Search, Eye, ToggleLeft, ToggleRight, Shield, Trash2 } from 'lucide-react'
import adminApi from '../../api/adminApi.js'
import { fmt, fmtDate, fmtTime, fmtNaira } from '../../utils/format.js'
import Badge from '../ui/Badge.jsx'
import Spinner from '../ui/Spinner.jsx'
import EmptyState from '../ui/EmptyState.jsx'
import Modal from '../ui/Modal.jsx'
import ConfirmDialog from '../ui/ConfirmDialog.jsx'
import Pagination from '../ui/Pagination.jsx'
import { Users } from 'lucide-react'

export default function UsersSection({ addToast }) {
  const [users, setUsers] = useState([])
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 })
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterIsActive, setFilterIsActive] = useState('')
  const [filterIsAdmin, setFilterIsAdmin] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [selectedUser, setSelectedUser] = useState(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [detailData, setDetailData] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [confirmDialog, setConfirmDialog] = useState({ open: false })
  const [actionLoading, setActionLoading] = useState(null)
  const searchTimer = useRef(null)

  const loadUsers = useCallback(async (overrides = {}) => {
    setLoading(true)
    try {
      const res = await adminApi.getUsers({ page: pagination.page, limit: 20, search, isActive: filterIsActive, isAdmin: filterIsAdmin, sortBy, ...overrides })
      setUsers(res.users || [])
      setPagination(res.pagination)
    } catch (e) { addToast(e.message, 'error') }
    setLoading(false)
  }, [pagination.page, search, filterIsActive, filterIsAdmin, sortBy, addToast])

  useEffect(() => { loadUsers() }, [pagination.page, filterIsActive, filterIsAdmin, sortBy])

  const handleSearchChange = (v) => {
    setSearch(v)
    clearTimeout(searchTimer.current)
    searchTimer.current = setTimeout(() => loadUsers({ search: v, page: 1 }), 500)
  }

  const openDetail = async (u) => {
    setSelectedUser(u); setDetailOpen(true); setDetailLoading(true)
    try { const res = await adminApi.getUserDetail(u._id); setDetailData(res.user) }
    catch (e) { addToast(e.message, 'error') }
    setDetailLoading(false)
  }

  const handleToggleUser = (userId, currentActive, name) => {
    setConfirmDialog({
      open: true, title: currentActive ? 'Deactivate User' : 'Activate User',
      message: `Are you sure you want to ${currentActive ? 'deactivate' : 'activate'} ${name}?`,
      danger: currentActive,
      onConfirm: async () => {
        setActionLoading(userId)
        try { await adminApi.toggleUser(userId); addToast(`User ${currentActive ? 'deactivated' : 'activated'}.`); loadUsers(); setConfirmDialog({ open: false }) }
        catch (e) { addToast(e.message, 'error') }
        setActionLoading(null)
      },
    })
  }

  const handleToggleAdmin = (userId, currentAdmin, name) => {
    setConfirmDialog({
      open: true, title: currentAdmin ? 'Remove Admin' : 'Grant Admin',
      message: `${currentAdmin ? 'Remove admin rights from' : 'Grant admin rights to'} ${name}?`,
      danger: currentAdmin,
      onConfirm: async () => {
        setActionLoading(userId)
        try { await adminApi.toggleAdmin(userId); addToast(`Admin role ${currentAdmin ? 'removed' : 'granted'}.`); loadUsers(); setConfirmDialog({ open: false }) }
        catch (e) { addToast(e.message, 'error') }
        setActionLoading(null)
      },
    })
  }

  const handleDeleteUser = (userId, name) => {
    setConfirmDialog({
      open: true, title: 'Delete User',
      message: `Permanently delete ${name}? This action soft-deletes the account.`,
      danger: true,
      onConfirm: async () => {
        setActionLoading(userId)
        try { await adminApi.deleteUser(userId); addToast('User deleted.'); loadUsers(); setConfirmDialog({ open: false }) }
        catch (e) { addToast(e.message, 'error') }
        setActionLoading(null)
      },
    })
  }

  return (
    <div className="space-y-5">
      <div className="bg-white/90 rounded-2xl p-4 shadow-sm flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8b7355]" />
          <input value={search} onChange={(e) => handleSearchChange(e.target.value)} placeholder="Search by name or email…"
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-[#e8e6e3] text-sm font-light bg-[#faf9f7] outline-none focus:border-[#8b7355]" />
        </div>
        <select value={filterIsActive} onChange={(e) => { setFilterIsActive(e.target.value); setPagination((p) => ({ ...p, page: 1 })) }}
          className="px-3 py-2.5 rounded-xl border border-[#e8e6e3] text-sm font-light bg-[#faf9f7] outline-none focus:border-[#8b7355]">
          <option value="">All Status</option><option value="true">Active</option><option value="false">Inactive</option>
        </select>
        <select value={filterIsAdmin} onChange={(e) => { setFilterIsAdmin(e.target.value); setPagination((p) => ({ ...p, page: 1 })) }}
          className="px-3 py-2.5 rounded-xl border border-[#e8e6e3] text-sm font-light bg-[#faf9f7] outline-none focus:border-[#8b7355]">
          <option value="">All Roles</option><option value="true">Admins</option><option value="false">Users</option>
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-[#e8e6e3] text-sm font-light bg-[#faf9f7] outline-none focus:border-[#8b7355]">
          <option value="newest">Newest</option><option value="oldest">Oldest</option>
          <option value="streak">Top Streak</option><option value="lastLogin">Last Login</option><option value="name">Name A-Z</option>
        </select>
        <div className="ml-auto text-xs text-[#8b7355] font-light">{fmt(pagination.total)} users</div>
      </div>

      <div className="bg-white/90 rounded-3xl shadow-lg overflow-hidden">
        {loading ? <div className="flex items-center justify-center h-48"><Spinner size={28} /></div>
          : users.length === 0 ? <EmptyState icon={Users} title="No users found" message="Try adjusting your filters" />
          : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="border-b border-[#f0ede8]">
                {['User','Email','Status','Role','Skin Type','Streak','Analyses','Joined','Actions'].map((h) => (
                  <th key={h} className="px-5 py-4 text-left text-xs font-light text-[#8b7355] whitespace-nowrap">{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="border-b border-[#f8f6f3] hover:bg-[#faf9f7] transition-colors">
                    <td className="px-5 py-3.5">
                      <button onClick={() => openDetail(u)} className="flex items-center gap-3 hover:underline text-left">
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#8b7355]/20 to-[#8b7355]/10 flex items-center justify-center shrink-0">
                          <span className="text-xs text-[#8b7355]">{u.name?.charAt(0)?.toUpperCase()}</span>
                        </div>
                        <span className="text-sm text-[#2a2420] font-light whitespace-nowrap">{u.name}</span>
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#5a5450] font-light">{u.email}</td>
                    <td className="px-5 py-3.5"><Badge color={u.isActive ? 'green' : 'red'}>{u.isActive ? 'Active' : 'Inactive'}</Badge></td>
                    <td className="px-5 py-3.5">{u.isAdmin ? <Badge color="purple">Admin</Badge> : <Badge color="default">User</Badge>}</td>
                    <td className="px-5 py-3.5 text-xs text-[#5a5450] font-light">{u.skinProfile?.skinType || '—'}</td>
                    <td className="px-5 py-3.5 text-xs text-[#5a5450] font-light">{u.routineStreak || 0}🔥</td>
                    <td className="px-5 py-3.5 text-xs text-[#5a5450] font-light">{u.totalAnalyses || 0}</td>
                    <td className="px-5 py-3.5 text-xs text-[#5a5450] font-light whitespace-nowrap">{fmtDate(u.createdAt)}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1">
                        <button onClick={() => openDetail(u)} title="View" className="p-1.5 rounded-lg hover:bg-[#f0ede8] text-[#8b7355] transition-colors"><Eye size={14} /></button>
                        <button onClick={() => handleToggleUser(u._id, u.isActive, u.name)} disabled={actionLoading === u._id} title={u.isActive ? 'Deactivate' : 'Activate'}
                          className="p-1.5 rounded-lg hover:bg-[#f0ede8] text-[#8b7355] transition-colors disabled:opacity-40">
                          {u.isActive ? <ToggleRight size={14} className="text-green-500" /> : <ToggleLeft size={14} className="text-red-400" />}
                        </button>
                        <button onClick={() => handleToggleAdmin(u._id, u.isAdmin, u.name)} disabled={actionLoading === u._id} title={u.isAdmin ? 'Remove Admin' : 'Make Admin'}
                          className="p-1.5 rounded-lg hover:bg-[#f0ede8] text-[#8b7355] transition-colors disabled:opacity-40">
                          <Shield size={14} className={u.isAdmin ? 'text-purple-500' : 'text-[#8b7355]/40'} />
                        </button>
                        <button onClick={() => handleDeleteUser(u._id, u.name)} disabled={u.isAdmin || actionLoading === u._id} title="Delete"
                          className="p-1.5 rounded-lg hover:bg-red-50 text-red-400 transition-colors disabled:opacity-20"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="p-4"><Pagination page={pagination.page} pages={pagination.pages} onPage={(p) => setPagination((prev) => ({ ...prev, page: p }))} /></div>
      </div>

      <Modal open={detailOpen} onClose={() => { setDetailOpen(false); setDetailData(null) }} title={selectedUser?.name || 'User Detail'} wide>
        {detailLoading ? <div className="flex justify-center py-8"><Spinner size={28} /></div> : detailData ? (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              {[['Email', detailData.email],['Auth Provider', <Badge color={detailData.authProvider === 'google' ? 'blue' : 'default'}>{detailData.authProvider}</Badge>],
                ['Skin Type', detailData.skinProfile?.skinType || '—'],['Skin Score', `${detailData.currentSkinScore || 0} / 100`],
                ['Routine Streak', `${detailData.routineStreak || 0} days 🔥`],['Last Login', fmtTime(detailData.lastLogin)],
                ['Total Analyses', detailData.totalAnalyses || 0],['Routine Logs', detailData.routineStats?.totalLogs || 0]
              ].map(([label, value], i) => (
                <div key={i} className="space-y-1">
                  <p className="text-xs text-[#8b7355] font-light">{label}</p>
                  <p className="text-sm text-[#2a2420] font-light">{value}</p>
                </div>
              ))}
            </div>
            {detailData.skinProfile?.concerns?.length > 0 && (
              <div>
                <p className="text-xs text-[#8b7355] font-light mb-2">Skin Concerns</p>
                <div className="flex flex-wrap gap-1.5">{detailData.skinProfile.concerns.map((c) => <Badge key={c}>{c}</Badge>)}</div>
              </div>
            )}
            {detailData.recentAnalyses?.length > 0 && (
              <div>
                <p className="text-xs text-[#8b7355] font-light mb-2">Recent Analyses</p>
                <div className="space-y-2">
                  {detailData.recentAnalyses.map((a) => (
                    <div key={a._id} className="flex items-center gap-3 p-3 bg-[#f8f6f3] rounded-xl">
                      <Badge color={a.status === 'completed' ? 'green' : a.status === 'failed' ? 'red' : 'amber'}>{a.status}</Badge>
                      <span className="text-xs text-[#2a2420] font-light">{a.skinType} — Score {a.analysisScore}</span>
                      <span className="ml-auto text-[10px] text-[#8b7355]">{fmtDate(a.createdAt)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {detailData.savedProducts?.length > 0 && (
              <div>
                <p className="text-xs text-[#8b7355] font-light mb-2">Saved Products ({detailData.savedProducts.length})</p>
                <div className="flex flex-wrap gap-2">
                  {detailData.savedProducts.map((p) => (
                    <div key={p._id} className="flex items-center gap-2 px-3 py-1.5 bg-[#f8f6f3] rounded-xl">
                      <span className="text-xs text-[#2a2420] font-light">{p.name}</span>
                      <span className="text-[10px] text-[#8b7355]">{fmtNaira(p.price)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : null}
      </Modal>

      <ConfirmDialog open={confirmDialog.open} onClose={() => setConfirmDialog({ open: false })}
        onConfirm={confirmDialog.onConfirm} title={confirmDialog.title} message={confirmDialog.message}
        danger={confirmDialog.danger} loading={!!actionLoading} />
    </div>
  )
}
