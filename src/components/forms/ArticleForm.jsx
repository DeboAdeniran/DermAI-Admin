import { useState } from 'react'
import { Check } from 'lucide-react'
import Input from '../ui/Input.jsx'
import Textarea from '../ui/Textarea.jsx'
import Select from '../ui/Select.jsx'
import Toggle from '../ui/Toggle.jsx'
import Spinner from '../ui/Spinner.jsx'
import { ARTICLE_CATEGORIES, SKIN_TYPES } from '../../constants/skincare.js'

export default function ArticleForm({ initial, onSave, loading }) {
  const [form, setForm] = useState({
    title: '', slug: '', excerpt: '', content: '', category: 'Skin Basics',
    readTimeMinutes: 3, authorName: 'DermAI Team',
    authorBio: '', isPublished: false, isFeatured: false, coverImage: '',
    ...initial,
    skinTypes: initial?.skinTypes || [],
    tags: Array.isArray(initial?.tags) ? initial.tags.join(', ') : (initial?.tags || ''),
  })

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }))
  const toggleSkinType = (v) => setForm((p) => ({
    ...p, skinTypes: p.skinTypes.includes(v) ? p.skinTypes.filter((x) => x !== v) : [...p.skinTypes, v],
  }))

  const handleSubmit = () => {
    if (!form.title || !form.excerpt || !form.content || !form.category) return
    onSave({
      ...form,
      tags: JSON.stringify(form.tags.split(',').map((s) => s.trim()).filter(Boolean)),
      skinTypes: JSON.stringify(form.skinTypes),
    })
  }

  return (
    <div className="space-y-4">
      <Input label="Title *" value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="How to Build a Skincare Routine for Nigerian Weather" />
      <div className="grid grid-cols-2 gap-4">
        <Input label="Slug (auto-generated if empty)" value={form.slug} onChange={(e) => set('slug', e.target.value)} placeholder="skincare-routine-nigerian-weather" />
        <Select label="Category *" value={form.category} onChange={(e) => set('category', e.target.value)}>
          {ARTICLE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </Select>
      </div>
      <Textarea label="Excerpt *" value={form.excerpt} onChange={(e) => set('excerpt', e.target.value)} rows={2} placeholder="Short summary shown in article cards…" />
      <Textarea label="Content *" value={form.content} onChange={(e) => set('content', e.target.value)} rows={10} placeholder="Full article content (HTML or Markdown supported)…" />
      <Input label="Cover Image URL" value={form.coverImage} onChange={(e) => set('coverImage', e.target.value)} placeholder="https://…" />
      <div className="grid grid-cols-2 gap-4">
        <Input label="Author Name" value={form.authorName} onChange={(e) => set('authorName', e.target.value)} />
        <Input label="Read Time (minutes)" type="number" value={form.readTimeMinutes} onChange={(e) => set('readTimeMinutes', e.target.value)} />
      </div>
      <Input label="Tags (comma-separated)" value={form.tags} onChange={(e) => set('tags', e.target.value)} placeholder="acne, moisturizer, harmattan" />

      <div className="space-y-2">
        <label className="text-xs font-light text-[#5a5450]">Relevant Skin Types</label>
        <div className="flex flex-wrap gap-2">
          {SKIN_TYPES.map((st) => (
            <button key={st} onClick={() => toggleSkinType(st)} type="button"
              className={`px-3 py-1 rounded-full text-xs font-light transition-all ${form.skinTypes.includes(st) ? 'bg-[#8b7355] text-white' : 'bg-[#f0ede8] text-[#5a5450] hover:bg-[#e8e6e3]'}`}>
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-6">
        <div className="flex items-center gap-3">
          <Toggle checked={form.isPublished} onChange={(v) => set('isPublished', v)} />
          <span className="text-sm font-light text-[#5a5450]">Published</span>
        </div>
        <div className="flex items-center gap-3">
          <Toggle checked={form.isFeatured} onChange={(v) => set('isFeatured', v)} />
          <span className="text-sm font-light text-[#5a5450]">Featured</span>
        </div>
      </div>

      <button onClick={handleSubmit} disabled={loading || !form.title || !form.excerpt || !form.content}
        className="w-full py-3 bg-gradient-to-r from-[#8b7355] to-[#6d5a43] text-white rounded-xl text-sm font-light flex items-center justify-center gap-2 hover:shadow-md transition-all disabled:opacity-60">
        {loading ? <Spinner size={16} className="text-white" /> : <Check size={16} />}
        Save Article
      </button>
    </div>
  )
}
