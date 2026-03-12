import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function Pagination({ page, pages, onPage }) {
  if (pages <= 1) return null
  return (
    <div className="flex items-center gap-2 justify-center mt-6">
      <button onClick={() => onPage(page - 1)} disabled={page <= 1}
        className="p-2 rounded-xl hover:bg-[#f0ede8] disabled:opacity-30 text-[#8b7355] transition-colors">
        <ChevronLeft size={16} />
      </button>
      {Array.from({ length: Math.min(pages, 7) }, (_, i) => {
        let p
        if (pages <= 7) p = i + 1
        else if (page <= 4) p = i + 1
        else if (page >= pages - 3) p = pages - 6 + i
        else p = page - 3 + i
        return (
          <button key={p} onClick={() => onPage(p)}
            className={`w-9 h-9 rounded-xl text-sm font-light transition-colors ${p === page ? 'bg-[#8b7355] text-white' : 'text-[#5a5450] hover:bg-[#f0ede8]'}`}>
            {p}
          </button>
        )
      })}
      <button onClick={() => onPage(page + 1)} disabled={page >= pages}
        className="p-2 rounded-xl hover:bg-[#f0ede8] disabled:opacity-30 text-[#8b7355] transition-colors">
        <ChevronRight size={16} />
      </button>
    </div>
  )
}
