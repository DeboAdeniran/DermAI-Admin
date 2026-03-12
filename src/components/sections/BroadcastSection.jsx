import { useState, useEffect } from 'react'
import { Megaphone, Send, Clock } from 'lucide-react'
import adminApi from '../../api/adminApi.js'
import { fmt, fmtTime } from '../../utils/format.js'
import Input from '../ui/Input.jsx'
import Textarea from '../ui/Textarea.jsx'
import Badge from '../ui/Badge.jsx'
import Spinner from '../ui/Spinner.jsx'
import EmptyState from '../ui/EmptyState.jsx'

export default function BroadcastSection({ addToast }) {
  const [form, setForm] = useState({ title: '', message: '', link: '/dashboard', target: 'all' })
  const [sending, setSending] = useState(false)
  const [history, setHistory] = useState([])
  const [historyLoading, setHistoryLoading] = useState(true)

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }))

  useEffect(() => {
    adminApi.getBroadcastHistory()
      .then((res) => { setHistory(res.broadcasts || []); setHistoryLoading(false) })
      .catch((e) => { addToast(e.message, 'error'); setHistoryLoading(false) })
  }, [addToast])

  const handleSend = async () => {
    if (!form.title || !form.message) return
    setSending(true)
    try {
      const res = await adminApi.broadcast({ title: form.title, message: form.message, link: form.link, targetAll: form.target === 'all', targetOnboarded: form.target === 'onboarded' })
      addToast(`Sent to ${res.count} users.`)
      setForm({ title: '', message: '', link: '/dashboard', target: 'all' })
      const hRes = await adminApi.getBroadcastHistory()
      setHistory(hRes.broadcasts || [])
    } catch (e) { addToast(e.message, 'error') }
    setSending(false)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      <div className="lg:col-span-2 bg-white/90 rounded-3xl p-6 shadow-lg">
        <h3 className="text-base text-[#2a2420] font-light mb-5 flex items-center gap-2"><Megaphone size={18} className="text-[#8b7355]" /> Compose Announcement</h3>
        <div className="space-y-4">
          <Input label="Title *" value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="New Feature Announcement" />
          <Textarea label="Message *" value={form.message} onChange={(e) => set('message', e.target.value)} rows={5} placeholder="Hey everyone! We've just launched…" />
          <Input label="Link (optional)" value={form.link} onChange={(e) => set('link', e.target.value)} placeholder="/dashboard" />
          <div className="space-y-2">
            <label className="text-xs font-light text-[#5a5450]">Target Audience</label>
            <div className="space-y-2">
              {[['all','All active users'],['onboarded','Onboarded users only']].map(([val, label]) => (
                <label key={val} className="flex items-center gap-3 p-3 bg-[#f8f6f3] rounded-xl cursor-pointer hover:bg-[#f0ede8] transition-colors">
                  <input type="radio" name="target" value={val} checked={form.target === val} onChange={(e) => set('target', e.target.value)} className="accent-[#8b7355]" />
                  <span className="text-sm font-light text-[#2a2420]">{label}</span>
                </label>
              ))}
            </div>
          </div>
          <button onClick={handleSend} disabled={sending || !form.title || !form.message}
            className="w-full py-3 bg-gradient-to-r from-[#8b7355] to-[#6d5a43] text-white rounded-xl text-sm font-light flex items-center justify-center gap-2 hover:shadow-md transition-all disabled:opacity-60">
            {sending ? <Spinner size={16} className="text-white" /> : <Send size={16} />}
            Send Announcement
          </button>
        </div>
      </div>

      <div className="lg:col-span-3 bg-white/90 rounded-3xl p-6 shadow-lg">
        <h3 className="text-base text-[#2a2420] font-light mb-5 flex items-center gap-2"><Clock size={16} className="text-[#8b7355]" /> Broadcast History</h3>
        {historyLoading ? <div className="flex justify-center py-8"><Spinner size={24} /></div>
          : history.length === 0 ? <EmptyState icon={Megaphone} title="No broadcasts yet" message="Sent announcements will appear here" />
          : (
          <div className="space-y-3 max-h-[600px] overflow-y-auto">
            {history.map((b, i) => (
              <div key={i} className="p-4 bg-[#f8f6f3] rounded-2xl border border-[#f0ede8]">
                <div className="flex items-start justify-between gap-3 mb-1">
                  <p className="text-sm text-[#2a2420] font-light">{b.title}</p>
                  <Badge color="default">{fmt(b.count)} sent</Badge>
                </div>
                <p className="text-xs text-[#5a5450] font-light mb-2 leading-relaxed">{b.message}</p>
                <p className="text-[10px] text-[#8b7355] font-light">{fmtTime(b.createdAt)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
