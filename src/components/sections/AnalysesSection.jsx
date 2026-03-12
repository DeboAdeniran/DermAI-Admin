import { useState, useEffect, useCallback } from 'react'
import { Trash2, BarChart2 } from 'lucide-react'
import adminApi from '../../api/adminApi.js'
import { fmt, fmtDate } from '../../utils/format.js'
import { SKIN_TYPES } from '../../constants/skincare.js'
import Badge from '../ui/Badge.jsx'
import Spinner from '../ui/Spinner.jsx'
import EmptyState from '../ui/EmptyState.jsx'
import ConfirmDialog from '../ui/ConfirmDialog.jsx'
import Pagination from '../ui/Pagination.jsx'

export default function AnalysesSection({ addToast }) {
  const [analyses, setAnalyses] = useState([])
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 })
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState('')
  const [filterSkinType, setFilterSkinType] = useState('')
  const [confirmDialog, setConfirmDialog] = useState({ open: false })
  const [actionLoading, setActionLoading] = useState(null)

  const loadAnalyses = useCallback(async () => {
    setLoading(true)
    try {
      const res = await adminApi.getAnalyses({ page: pagination.page, limit: 20, status: filterStatus, skinType: filterSkinType })
      setAnalyses(res.analyses || []); setPagination(res.pagination)
    } catch (e) { addToast(e.message, 'error') }
    setLoading(false)
  }, [pagination.page, filterStatus, filterSkinType, addToast])

  useEffect(() => { loadAnalyses() }, [loadAnalyses])

  const handleDelete = (id) => {
    setConfirmDialog({ open: true, title: 'Delete Analysis', danger: true, message: 'Delete this analysis and its Cloudinary photo permanently?',
      onConfirm: async () => { setActionLoading(id); try { await adminApi.deleteAnalysis(id); addToast('Analysis deleted.'); loadAnalyses(); setConfirmDialog({ open: false }) } catch (e) { addToast(e.message, 'error') }; setActionLoading(null) } })
  }

  return (
    <div className="space-y-5">
      <div className="bg-white/90 rounded-2xl p-4 shadow-sm flex flex-wrap gap-3 items-center">
        <select value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setPagination((p) => ({ ...p, page: 1 })) }}
          className="px-3 py-2.5 rounded-xl border border-[#e8e6e3] text-sm font-light bg-[#faf9f7] outline-none focus:border-[#8b7355]">
          <option value="">All Status</option><option value="completed">Completed</option>
          <option value="failed">Failed</option><option value="processing">Processing</option>
        </select>
        <select value={filterSkinType} onChange={(e) => { setFilterSkinType(e.target.value); setPagination((p) => ({ ...p, page: 1 })) }}
          className="px-3 py-2.5 rounded-xl border border-[#e8e6e3] text-sm font-light bg-[#faf9f7] outline-none focus:border-[#8b7355]">
          <option value="">All Skin Types</option>{SKIN_TYPES.map((st) => <option key={st}>{st}</option>)}
        </select>
        <div className="ml-auto text-xs text-[#8b7355] font-light">{fmt(pagination.total)} analyses</div>
      </div>

      <div className="bg-white/90 rounded-3xl shadow-lg overflow-hidden">
        {loading ? <div className="flex items-center justify-center h-48"><Spinner size={28} /></div>
          : analyses.length === 0 ? <EmptyState icon={BarChart2} title="No analyses found" message="Analyses will appear here" />
          : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="border-b border-[#f0ede8]">
                {['User','Skin Type','Score','Conditions','Status','Duration','Created','Actions'].map((h) => (
                  <th key={h} className="px-5 py-4 text-left text-xs font-light text-[#8b7355] whitespace-nowrap">{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {analyses.map((a) => (
                  <tr key={a._id} className="border-b border-[#f8f6f3] hover:bg-[#faf9f7] transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="text-xs text-[#2a2420] font-light">{a.user?.name || '—'}</p>
                      <p className="text-[10px] text-[#8b7355] font-light">{a.user?.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#5a5450] font-light">{a.skinType || '—'}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <div className="w-12 h-1.5 bg-[#f0ede8] rounded-full">
                          <div className="h-full bg-[#8b7355] rounded-full" style={{ width: `${a.analysisScore || 0}%` }} />
                        </div>
                        <span className="text-xs text-[#5a5450] font-light">{a.analysisScore || 0}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap gap-1 max-w-40">
                        {(a.conditions || []).slice(0, 3).map((c) => (
                          <span key={c.name} className="text-[10px] bg-[#f0ede8] text-[#8b7355] px-1.5 py-0.5 rounded-full font-light">{c.name}</span>
                        ))}
                        {(a.conditions || []).length > 3 && <span className="text-[10px] text-[#8b7355]">+{a.conditions.length - 3}</span>}
                      </div>
                    </td>
                    <td className="px-5 py-3.5"><Badge color={a.status === 'completed' ? 'green' : a.status === 'failed' ? 'red' : 'amber'}>{a.status}</Badge></td>
                    <td className="px-5 py-3.5 text-xs text-[#5a5450] font-light">{a.processingTimeMs ? `${(a.processingTimeMs / 1000).toFixed(1)}s` : '—'}</td>
                    <td className="px-5 py-3.5 text-xs text-[#5a5450] font-light whitespace-nowrap">{fmtDate(a.createdAt)}</td>
                    <td className="px-5 py-3.5">
                      <button onClick={() => handleDelete(a._id)} disabled={actionLoading === a._id} title="Delete"
                        className="p-1.5 rounded-lg hover:bg-red-50 text-red-400 transition-colors disabled:opacity-40"><Trash2 size={14} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="p-4"><Pagination page={pagination.page} pages={pagination.pages} onPage={(p) => setPagination((prev) => ({ ...prev, page: p }))} /></div>
      </div>

      <ConfirmDialog open={confirmDialog.open} onClose={() => setConfirmDialog({ open: false })}
        onConfirm={confirmDialog.onConfirm} title={confirmDialog.title} message={confirmDialog.message}
        danger={confirmDialog.danger} loading={!!actionLoading} />
    </div>
  )
}
