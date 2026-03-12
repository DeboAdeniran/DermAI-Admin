import { useState, useEffect, useCallback, useRef } from 'react'
import { Search, Plus, Edit2, Trash2, ToggleLeft, ToggleRight, Package } from 'lucide-react'
import adminApi from '../../api/adminApi.js'
import { fmt, fmtNaira } from '../../utils/format.js'
import { PRODUCT_CATEGORIES } from '../../constants/skincare.js'
import Badge from '../ui/Badge.jsx'
import Spinner from '../ui/Spinner.jsx'
import EmptyState from '../ui/EmptyState.jsx'
import Modal from '../ui/Modal.jsx'
import ConfirmDialog from '../ui/ConfirmDialog.jsx'
import Pagination from '../ui/Pagination.jsx'
import ProductForm from '../forms/ProductForm.jsx'
import { ShoppingBag } from 'lucide-react'

export default function ProductsSection({ addToast }) {
  const [products, setProducts] = useState([])
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 })
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState('')
  const [filterActive, setFilterActive] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [selected, setSelected] = useState(new Set())
  const [formModal, setFormModal] = useState({ open: false, product: null })
  const [formLoading, setFormLoading] = useState(false)
  const [confirmDialog, setConfirmDialog] = useState({ open: false })
  const [actionLoading, setActionLoading] = useState(null)
  const searchTimer = useRef(null)

  const loadProducts = useCallback(async (overrides = {}) => {
    setLoading(true)
    try {
      const res = await adminApi.getProducts({ page: pagination.page, limit: 20, search, category: filterCategory, isActive: filterActive, sortBy, ...overrides })
      setProducts(res.products || []); setPagination(res.pagination)
    } catch (e) { addToast(e.message, 'error') }
    setLoading(false)
  }, [pagination.page, search, filterCategory, filterActive, sortBy, addToast])

  useEffect(() => { loadProducts() }, [pagination.page, filterCategory, filterActive, sortBy])

  const handleSearch = (v) => { setSearch(v); clearTimeout(searchTimer.current); searchTimer.current = setTimeout(() => loadProducts({ search: v, page: 1 }), 500) }

  const handleCreate = async (data) => { setFormLoading(true); try { await adminApi.createProduct(data); addToast('Product created.'); setFormModal({ open: false }); loadProducts() } catch (e) { addToast(e.message, 'error') }; setFormLoading(false) }
  const handleUpdate = async (id, data) => { setFormLoading(true); try { await adminApi.updateProduct(id, data); addToast('Product updated.'); setFormModal({ open: false }); loadProducts() } catch (e) { addToast(e.message, 'error') }; setFormLoading(false) }

  const handleToggle = async (id, isActive, name) => {
    setActionLoading(id)
    try { await adminApi.toggleProduct(id); addToast(`${name} ${isActive ? 'deactivated' : 'activated'}.`); loadProducts() }
    catch (e) { addToast(e.message, 'error') }
    setActionLoading(null)
  }

  const handleDelete = (id, name) => {
    setConfirmDialog({ open: true, title: 'Delete Product', danger: true, message: `Delete "${name}" permanently?`,
      onConfirm: async () => { setActionLoading(id); try { await adminApi.deleteProduct(id); addToast('Product deleted.'); loadProducts(); setConfirmDialog({ open: false }) } catch (e) { addToast(e.message, 'error') }; setActionLoading(null) } })
  }

  const handleBulkDelete = () => {
    if (!selected.size) return
    setConfirmDialog({ open: true, title: 'Bulk Delete', danger: true, message: `Delete ${selected.size} products permanently?`,
      onConfirm: async () => { try { await adminApi.bulkDeleteProducts([...selected]); addToast(`${selected.size} products deleted.`); setSelected(new Set()); loadProducts(); setConfirmDialog({ open: false }) } catch (e) { addToast(e.message, 'error') } } })
  }

  const handleBulkToggle = async (isActive) => {
    if (!selected.size) return
    try { await adminApi.bulkToggleProducts([...selected], isActive); addToast(`${selected.size} products ${isActive ? 'activated' : 'deactivated'}.`); setSelected(new Set()); loadProducts() }
    catch (e) { addToast(e.message, 'error') }
  }

  const toggleSelect = (id) => setSelected((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n })
  const allSelected = products.length > 0 && products.every((p) => selected.has(p._id))
  const toggleAll = () => allSelected ? setSelected(new Set()) : setSelected(new Set(products.map((p) => p._id)))

  const openEdit = async (p) => {
    try { const res = await adminApi.getProductById(p._id); const full = res.product; setFormModal({ open: true, product: { ...full, imageUrl: full.image, ingredients: Array.isArray(full.ingredients) ? full.ingredients.join(', ') : '' } }) }
    catch (e) { setFormModal({ open: true, product: { ...p, imageUrl: p.image, ingredients: Array.isArray(p.ingredients) ? p.ingredients.join(', ') : '' } }) }
  }

  return (
    <div className="space-y-5">
      <div className="bg-white/90 rounded-2xl p-4 shadow-sm flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8b7355]" />
          <input value={search} onChange={(e) => handleSearch(e.target.value)} placeholder="Search products…"
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-[#e8e6e3] text-sm font-light bg-[#faf9f7] outline-none focus:border-[#8b7355]" />
        </div>
        <select value={filterCategory} onChange={(e) => { setFilterCategory(e.target.value); setPagination((p) => ({ ...p, page: 1 })) }}
          className="px-3 py-2.5 rounded-xl border border-[#e8e6e3] text-sm font-light bg-[#faf9f7] outline-none focus:border-[#8b7355]">
          <option value="">All Categories</option>{PRODUCT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={filterActive} onChange={(e) => { setFilterActive(e.target.value); setPagination((p) => ({ ...p, page: 1 })) }}
          className="px-3 py-2.5 rounded-xl border border-[#e8e6e3] text-sm font-light bg-[#faf9f7] outline-none focus:border-[#8b7355]">
          <option value="">All Status</option><option value="true">Active</option><option value="false">Inactive</option>
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-[#e8e6e3] text-sm font-light bg-[#faf9f7] outline-none focus:border-[#8b7355]">
          <option value="newest">Newest</option><option value="oldest">Oldest</option>
          <option value="price-low">Price Low</option><option value="price-high">Price High</option>
          <option value="rating">Rating</option><option value="name">Name A-Z</option>
        </select>
        {selected.size > 0 && (
          <div className="flex items-center gap-2">
            <button onClick={() => handleBulkToggle(true)} className="px-3 py-2 rounded-xl bg-green-50 text-green-700 text-xs font-light hover:bg-green-100 transition-colors">Activate {selected.size}</button>
            <button onClick={() => handleBulkToggle(false)} className="px-3 py-2 rounded-xl bg-amber-50 text-amber-700 text-xs font-light hover:bg-amber-100 transition-colors">Deactivate {selected.size}</button>
            <button onClick={handleBulkDelete} className="px-3 py-2 rounded-xl bg-red-50 text-red-600 text-xs font-light hover:bg-red-100 transition-colors">Delete {selected.size}</button>
          </div>
        )}
        <button onClick={() => setFormModal({ open: true, product: null })}
          className="ml-auto flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#8b7355] to-[#6d5a43] text-white text-sm font-light hover:shadow-md transition-all">
          <Plus size={15} /> Add Product
        </button>
      </div>

      <div className="bg-white/90 rounded-3xl shadow-lg overflow-hidden">
        {loading ? <div className="flex items-center justify-center h-48"><Spinner size={28} /></div>
          : products.length === 0 ? <EmptyState icon={ShoppingBag} title="No products found" message="Add your first product" />
          : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="border-b border-[#f0ede8]">
                <th className="px-5 py-4 w-10"><input type="checkbox" checked={allSelected} onChange={toggleAll} className="rounded border-[#e8e6e3] accent-[#8b7355]" /></th>
                {['Product','Category','Price','Status','Stock','Rating','Saves','Actions'].map((h) => (
                  <th key={h} className="px-5 py-4 text-left text-xs font-light text-[#8b7355] whitespace-nowrap">{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p._id} className={`border-b border-[#f8f6f3] hover:bg-[#faf9f7] transition-colors ${selected.has(p._id) ? 'bg-[#fdf9f5]' : ''}`}>
                    <td className="px-5 py-3.5"><input type="checkbox" checked={selected.has(p._id)} onChange={() => toggleSelect(p._id)} className="rounded border-[#e8e6e3] accent-[#8b7355]" /></td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[#f0ede8] shrink-0 overflow-hidden">
                          {p.image ? <img src={p.image} alt={p.name} className="w-full h-full object-cover" /> : <Package size={14} className="m-auto mt-2.5 text-[#8b7355]/30" />}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm text-[#2a2420] font-light truncate max-w-36">{p.name}</p>
                          <p className="text-[10px] text-[#8b7355] font-light">{p.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#5a5450] font-light">{p.category}</td>
                    <td className="px-5 py-3.5 text-xs text-[#2a2420] font-light">{fmtNaira(p.price)}</td>
                    <td className="px-5 py-3.5"><Badge color={p.isActive ? 'green' : 'red'}>{p.isActive ? 'Active' : 'Inactive'}</Badge></td>
                    <td className="px-5 py-3.5"><Badge color={p.inStock ? 'green' : 'amber'}>{p.inStock ? 'In Stock' : 'Out'}</Badge></td>
                    <td className="px-5 py-3.5 text-xs text-[#5a5450] font-light">{p.rating?.toFixed(1) || '—'} ⭐</td>
                    <td className="px-5 py-3.5 text-xs text-[#5a5450] font-light">{p.saveCount || 0}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1">
                        <button onClick={() => openEdit(p)} title="Edit" className="p-1.5 rounded-lg hover:bg-[#f0ede8] text-[#8b7355] transition-colors"><Edit2 size={14} /></button>
                        <button onClick={() => handleToggle(p._id, p.isActive, p.name)} disabled={actionLoading === p._id} title="Toggle"
                          className="p-1.5 rounded-lg hover:bg-[#f0ede8] text-[#8b7355] transition-colors disabled:opacity-40">
                          {p.isActive ? <ToggleRight size={14} className="text-green-500" /> : <ToggleLeft size={14} className="text-red-400" />}
                        </button>
                        <button onClick={() => handleDelete(p._id, p.name)} disabled={actionLoading === p._id} title="Delete"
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

      <Modal open={formModal.open} onClose={() => setFormModal({ open: false })} title={formModal.product ? 'Edit Product' : 'Add Product'} wide>
        <ProductForm initial={formModal.product} onSave={formModal.product ? (data) => handleUpdate(formModal.product._id, data) : handleCreate} loading={formLoading} />
      </Modal>

      <ConfirmDialog open={confirmDialog.open} onClose={() => setConfirmDialog({ open: false })}
        onConfirm={confirmDialog.onConfirm} title={confirmDialog.title} message={confirmDialog.message}
        danger={confirmDialog.danger} loading={!!actionLoading} />
    </div>
  )
}
