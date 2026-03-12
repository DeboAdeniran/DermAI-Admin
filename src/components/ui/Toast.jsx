import { X, CheckCircle, XCircle, AlertCircle } from 'lucide-react'

export default function Toast({ toasts, removeToast }) {
  return (
    <div className="fixed top-4 right-4 z-[9999] space-y-2 pointer-events-none">
      {toasts.map((t) => (
        <div key={t.id} className={`pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-2xl shadow-xl text-sm font-light max-w-xs animate-fade-in
          ${t.type === 'success' ? 'bg-green-50 border border-green-200 text-green-800' :
            t.type === 'error' ? 'bg-red-50 border border-red-200 text-red-800' :
            'bg-amber-50 border border-amber-200 text-amber-800'}`}>
          {t.type === 'success' ? <CheckCircle size={16} className="shrink-0 mt-0.5" /> :
           t.type === 'error'   ? <XCircle size={16} className="shrink-0 mt-0.5" /> :
           <AlertCircle size={16} className="shrink-0 mt-0.5" />}
          <span className="flex-1">{t.message}</span>
          <button onClick={() => removeToast(t.id)} className="shrink-0 opacity-60 hover:opacity-100"><X size={14} /></button>
        </div>
      ))}
    </div>
  )
}
