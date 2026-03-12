import { useState, useEffect, useCallback, useRef } from 'react'
import { Search, Plus, Edit2, Trash2, Eye, EyeOff, BookOpen } from 'lucide-react'
import adminApi from '../../api/adminApi.js'
import { fmt, fmtDate } from '../../utils/format.js'
import { ARTICLE_CATEGORIES } from '../../constants/skincare.js'
import Badge from '../ui/Badge.jsx'
import Spinner from '../ui/Spinner.jsx'
import EmptyState from '../ui/EmptyState.jsx'
import Modal from '../ui/Modal.jsx'
import ConfirmDialog from '../ui/ConfirmDialog.jsx'
import Pagination from '../ui/Pagination.jsx'
import ArticleForm from '../forms/ArticleForm.jsx'

export default function ArticlesSection({ addToast }) {
  const [articles, setArticles] = useState([])
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 })
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState('')
  const [filterPublished, setFilterPublished] = useState('')
  const [formModal, setFormModal] = useState({ open: false, article: null })
  const [formLoading, setFormLoading] = useState(false)
  const [confirmDialog, setConfirmDialog] = useState({ open: false })
  const [actionLoading, setActionLoading] = useState(null)
  const searchTimer = useRef(null)

  const loadArticles = useCallback(async (overrides = {}) => {
    setLoading(true)
    try {
      const res = await adminApi.getArticles({ page: pagination.page, limit: 20, search, category: filterCategory, isPublished: filterPublished, ...overrides })
      setArticles(res.articles || []); setPagination(res.pagination)
    } catch (e) { addToast(e.message, 'error') }
    setLoading(false)
  }, [pagination.page, search, filterCategory, filterPublished, addToast])

  useEffect(() => { loadArticles() }, [pagination.page, filterCategory, filterPublished])

  const handleSearch = (v) => { setSearch(v); clearTimeout(searchTimer.current); searchTimer.current = setTimeout(() => loadArticles({ search: v, page: 1 }), 500) }
  const handleCreate = async (data) => { setFormLoading(true); try { await adminApi.createArticle(data); addToast('Article created.'); setFormModal({ open: false }); loadArticles() } catch (e) { addToast(e.message, 'error') }; setFormLoading(false) }
  const handleUpdate = async (id, data) => { setFormLoading(true); try { await adminApi.updateArticle(id, data); addToast('Article updated.'); setFormModal({ open: false }); loadArticles() } catch (e) { addToast(e.message, 'error') }; setFormLoading(false) }

  const openEdit = async (a) => {
    try { const res = await adminApi.getArticleById(a._id); setFormModal({ open: true, article: res.article }) }
    catch (e) { addToast(e.message, 'error') }
  }

  const handleTogglePublish = async (id, isPublished, title) => {
    setActionLoading(id)
    try { await adminApi.toggleArticlePublish(id); addToast(`"${title}" ${isPublished ? 'unpublished' : 'published'}.`); loadArticles() }
    catch (e) { addToast(e.message, 'error') }
    setActionLoading(null)
  }

  const handleDelete = (id, title) => {
    setConfirmDialog({ open: true, title: 'Delete Article', danger: true, message: `Delete "${title}" permanently?`,
      onConfirm: async () => { setActionLoading(id); try { await adminApi.deleteArticle(id); addToast('Article deleted.'); loadArticles(); setConfirmDialog({ open: false }) } catch (e) { addToast(e.message, 'error') }; setActionLoading(null) } })
  }

  return (
    <div className="space-y-5">
      <div className="bg-white/90 rounded-2xl p-4 shadow-sm flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8b7355]" />
          <input value={search} onChange={(e) => handleSearch(e.target.value)} placeholder="Search articles…"
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-[#e8e6e3] text-sm font-light bg-[#faf9f7] outline-none focus:border-[#8b7355]" />
        </div>
        <select value={filterCategory} onChange={(e) => { setFilterCategory(e.target.value); setPagination((p) => ({ ...p, page: 1 })) }}
          className="px-3 py-2.5 rounded-xl border border-[#e8e6e3] text-sm font-light bg-[#faf9f7] outline-none focus:border-[#8b7355]">
          <option value="">All Categories</option>{ARTICLE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={filterPublished} onChange={(e) => { setFilterPublished(e.target.value); setPagination((p) => ({ ...p, page: 1 })) }}
          className="px-3 py-2.5 rounded-xl border border-[#e8e6e3] text-sm font-light bg-[#faf9f7] outline-none focus:border-[#8b7355]">
          <option value="">All Status</option><option value="true">Published</option><option value="false">Drafts</option>
        </select>
        <button onClick={() => setFormModal({ open: true, article: null })}
          className="ml-auto flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#8b7355] to-[#6d5a43] text-white text-sm font-light hover:shadow-md transition-all">
          <Plus size={15} /> New Article
        </button>
      </div>

      <div className="bg-white/90 rounded-3xl shadow-lg overflow-hidden">
        {loading ? <div className="flex items-center justify-center h-48"><Spinner size={28} /></div>
          : articles.length === 0 ? <EmptyState icon={BookOpen} title="No articles found" message="Create your first article" />
          : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="border-b border-[#f0ede8]">
                {['Title','Category','Author','Status','Views','Likes','Published','Actions'].map((h) => (
                  <th key={h} className="px-5 py-4 text-left text-xs font-light text-[#8b7355] whitespace-nowrap">{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {articles.map((a) => (
                  <tr key={a._id} className="border-b border-[#f8f6f3] hover:bg-[#faf9f7] transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="text-sm text-[#2a2420] font-light max-w-64 truncate">{a.title}</p>
                      <p className="text-[10px] text-[#8b7355] font-light">{a.readTimeMinutes} min read</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#5a5450] font-light whitespace-nowrap">{a.category}</td>
                    <td className="px-5 py-3.5 text-xs text-[#5a5450] font-light">{a.author?.name || '—'}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-col gap-1">
                        <Badge color={a.isPublished ? 'green' : 'amber'}>{a.isPublished ? 'Published' : 'Draft'}</Badge>
                        {a.isFeatured && <Badge color="purple">Featured</Badge>}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#5a5450] font-light">{fmt(a.views || 0)}</td>
                    <td className="px-5 py-3.5 text-xs text-[#5a5450] font-light">{fmt(a.likes || 0)}</td>
                    <td className="px-5 py-3.5 text-xs text-[#5a5450] font-light whitespace-nowrap">{a.publishedAt ? fmtDate(a.publishedAt) : '—'}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1">
                        <button onClick={() => openEdit(a)} title="Edit" className="p-1.5 rounded-lg hover:bg-[#f0ede8] text-[#8b7355] transition-colors"><Edit2 size={14} /></button>
                        <button onClick={() => handleTogglePublish(a._id, a.isPublished, a.title)} disabled={actionLoading === a._id} title={a.isPublished ? 'Unpublish' : 'Publish'}
                          className="p-1.5 rounded-lg hover:bg-[#f0ede8] text-[#8b7355] transition-colors disabled:opacity-40">
                          {a.isPublished ? <EyeOff size={14} className="text-amber-500" /> : <Eye size={14} className="text-green-500" />}
                        </button>
                        <button onClick={() => handleDelete(a._id, a.title)} disabled={actionLoading === a._id} title="Delete"
                          className="p-1.5 rounded-lg hover:bg-red-50 text-red-400 transition-colors disabled:opacity-40"><Trash2 size={14} /></button>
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

      <Modal open={formModal.open} onClose={() => setFormModal({ open: false })} title={formModal.article ? 'Edit Article' : 'New Article'} wide>
        <ArticleForm initial={formModal.article} onSave={formModal.article ? (data) => handleUpdate(formModal.article._id, data) : handleCreate} loading={formLoading} />
      </Modal>

      <ConfirmDialog open={confirmDialog.open} onClose={() => setConfirmDialog({ open: false })}
        onConfirm={confirmDialog.onConfirm} title={confirmDialog.title} message={confirmDialog.message}
        danger={confirmDialog.danger} loading={!!actionLoading} />
    </div>
  )
}
