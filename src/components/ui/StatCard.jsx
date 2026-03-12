import { ArrowUp, ArrowDown } from 'lucide-react'
import { fmt } from '../../utils/format.js'

const gradients = {
  default: 'from-[#8b7355] to-[#6d5a43]',
  blue:    'from-blue-500 to-blue-700',
  green:   'from-emerald-500 to-emerald-700',
  amber:   'from-amber-500 to-amber-700',
  purple:  'from-purple-500 to-purple-700',
  rose:    'from-rose-500 to-rose-700',
}

export default function StatCard({ label, value, sub, icon: Icon, trend, color = 'default' }) {
  return (
    <div className={`bg-gradient-to-br ${gradients[color] || gradients.default} rounded-2xl p-5 text-white shadow-md`}>
      <div className="flex items-start justify-between mb-3">
        <p className="text-xs font-light opacity-75">{label}</p>
        <Icon size={17} className="opacity-60" />
      </div>
      <p className="text-2xl font-light mb-1">{value}</p>
      <div className="flex items-center gap-1">
        {trend === 'up' && <ArrowUp size={11} className="opacity-70" />}
        {trend === 'down' && <ArrowDown size={11} className="opacity-70" />}
        {sub && <p className="text-xs font-light opacity-60">{sub}</p>}
      </div>
    </div>
  )
}
