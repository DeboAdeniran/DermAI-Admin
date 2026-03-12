import { useState, useEffect } from 'react'
import { Database, RefreshCw } from 'lucide-react'
import adminApi from '../../api/adminApi.js'
import { fmt, fmtTime } from '../../utils/format.js'
import Spinner from '../ui/Spinner.jsx'

export default function ScraperSection({ addToast }) {
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [running, setRunning] = useState(false)
  const [maxPages, setMaxPages] = useState(2)

  useEffect(() => {
    adminApi.getScraperStatus()
      .then((res) => { setStatus(res.scraperStatus); setLoading(false) })
      .catch((e) => { addToast(e.message, 'error'); setLoading(false) })
  }, [addToast])

  const handleRun = async () => {
    setRunning(true)
    try {
      await adminApi.runScraper(maxPages)
      addToast(`Jumia scraper started (${maxPages} pages). New products will appear shortly.`)
      setTimeout(async () => {
        const res = await adminApi.getScraperStatus().catch(() => null)
        if (res) setStatus(res.scraperStatus)
      }, 3000)
    } catch (e) { addToast(e.message, 'error') }
    setRunning(false)
  }

  return (
    <div className="max-w-lg space-y-6">
      <div className="bg-white/90 rounded-3xl p-6 shadow-lg">
        <h3 className="text-base text-[#2a2420] font-light mb-5 flex items-center gap-2"><Database size={18} className="text-[#8b7355]" /> Jumia Product Scraper</h3>
        {loading ? <Spinner size={24} /> : (
          <div className="space-y-4 mb-6">
            <div className="p-4 bg-[#f8f6f3] rounded-2xl">
              <p className="text-xs text-[#8b7355] font-light mb-1">Scraped Products</p>
              <p className="text-2xl text-[#2a2420] font-light">{fmt(status?.totalScrapedProducts || 0)}</p>
            </div>
            <div className="p-4 bg-[#f8f6f3] rounded-2xl">
              <p className="text-xs text-[#8b7355] font-light mb-1">Last Scraped</p>
              <p className="text-sm text-[#2a2420] font-light">{fmtTime(status?.lastScrapedAt) || 'Never'}</p>
            </div>
          </div>
        )}
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-light text-[#5a5450]">Max Pages to Scrape</label>
            <div className="flex items-center gap-3">
              <input type="range" min={1} max={10} value={maxPages} onChange={(e) => setMaxPages(Number(e.target.value))} className="flex-1 accent-[#8b7355]" />
              <span className="text-sm text-[#2a2420] font-light w-6 text-center">{maxPages}</span>
            </div>
            <p className="text-[10px] text-[#8b7355] font-light">Each page returns ~24 products. More pages = longer runtime.</p>
          </div>
          <button onClick={handleRun} disabled={running}
            className="w-full py-3 bg-gradient-to-r from-[#8b7355] to-[#6d5a43] text-white rounded-xl text-sm font-light flex items-center justify-center gap-2 hover:shadow-md transition-all disabled:opacity-60">
            {running ? <Spinner size={16} className="text-white" /> : <RefreshCw size={16} />}
            {running ? 'Scraper Running…' : 'Run Scraper Now'}
          </button>
          <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200">
            <p className="text-xs text-amber-800 font-light leading-relaxed">
              The scraper runs in the background and returns immediately. New products will appear in the Products section within a few minutes. It also runs automatically every Monday at 2:00 AM WAT.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
