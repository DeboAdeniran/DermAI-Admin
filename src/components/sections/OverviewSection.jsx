import { useState, useEffect, useCallback } from 'react'
import { Users, BarChart2, ShoppingBag, BookOpen, Activity, TrendingUp, AlertTriangle, Package, Star, CheckCircle } from 'lucide-react'
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts'
import adminApi from '../../api/adminApi.js'
import { fmt, fmtNaira, timeAgo } from '../../utils/format.js'
import { PIE_COLORS } from '../../constants/skincare.js'
import StatCard from '../ui/StatCard.jsx'
import Badge from '../ui/Badge.jsx'
import EmptyState from '../ui/EmptyState.jsx'
import Spinner from '../ui/Spinner.jsx'

export default function OverviewSection({ addToast }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await adminApi.getDashboard()
      setData(res)
    } catch (e) { addToast(e.message, 'error') }
    setLoading(false)
  }, [addToast])

  useEffect(() => { load() }, [load])

  if (loading) return <div className="flex items-center justify-center h-64"><Spinner size={32} /></div>
  if (!data) return null

  const { stats, topSavedProducts, skinTypeBreakdown, conditionBreakdown, recentFailedAnalyses, recentUsers } = data
  const pieData = (skinTypeBreakdown || []).map((s) => ({ name: s._id, value: s.count }))
  const barData = (conditionBreakdown || []).map((c) => ({ name: c._id, value: c.count }))

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Users"     value={fmt(stats.users.total)}            sub={`+${stats.users.newThisWeek} this week`}    icon={Users}         color="default" trend="up" />
        <StatCard label="Analyses"        value={fmt(stats.analyses.total)}         sub={`${stats.analyses.successRate}% success`}   icon={BarChart2}     color="blue"    trend="up" />
        <StatCard label="Products"        value={fmt(stats.products.total)}         sub={`${stats.products.active} active`}          icon={ShoppingBag}   color="green" />
        <StatCard label="Articles"        value={fmt(stats.articles.total)}         sub={`${stats.articles.published} published`}    icon={BookOpen}      color="purple" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Active Users"    value={fmt(stats.users.active)}           sub="completed onboarding"                       icon={Activity}      color="amber" />
        <StatCard label="New This Month"  value={fmt(stats.users.newThisMonth)}     sub="last 30 days"                               icon={TrendingUp}    color="blue" />
        <StatCard label="Failed Analyses" value={fmt(stats.analyses.failed)}        sub="need attention"                             icon={AlertTriangle} color="rose" />
        <StatCard label="Out of Stock"    value={fmt(stats.products.outOfStock)}    sub="products"                                   icon={Package}       color="amber" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white/90 rounded-3xl p-6 shadow-lg">
          <h3 className="text-base text-[#2a2420] font-light mb-5">Skin Type Distribution</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={85} dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => [fmt(v), 'Users']} />
              </PieChart>
            </ResponsiveContainer>
          ) : <EmptyState icon={BarChart2} title="No data" message="Run analyses to see distribution" />}
        </div>

        <div className="bg-white/90 rounded-3xl p-6 shadow-lg">
          <h3 className="text-base text-[#2a2420] font-light mb-5">Top Skin Conditions</h3>
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData} margin={{ top: 0, right: 0, bottom: 20, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0ede8" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#8b7355' }} angle={-30} textAnchor="end" interval={0} />
                <YAxis tick={{ fontSize: 10, fill: '#8b7355' }} />
                <Tooltip formatter={(v) => [fmt(v), 'Cases']} />
                <Bar dataKey="value" fill="#8b7355" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <EmptyState icon={Activity} title="No data" message="Conditions will appear after analyses" />}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white/90 rounded-3xl p-6 shadow-lg">
          <h3 className="text-base text-[#2a2420] font-light mb-4 flex items-center gap-2"><Star size={16} className="text-[#8b7355]" /> Top Saved Products</h3>
          {(topSavedProducts || []).length > 0 ? (
            <div className="space-y-3">
              {topSavedProducts.map((p, i) => (
                <div key={p._id} className="flex items-center gap-3">
                  <span className="w-5 text-xs text-[#8b7355] font-light shrink-0">{i + 1}</span>
                  <div className="w-9 h-9 rounded-xl bg-[#f0ede8] shrink-0 overflow-hidden">
                    {p.image ? <img src={p.image} alt={p.name} className="w-full h-full object-cover" /> : <Package size={14} className="m-auto mt-2.5 text-[#8b7355]/30" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-[#2a2420] font-light truncate">{p.name}</p>
                    <p className="text-[10px] text-[#8b7355] font-light">{p.brand}</p>
                  </div>
                  <Badge color="default">{p.saves} saves</Badge>
                </div>
              ))}
            </div>
          ) : <EmptyState icon={Star} title="No saves yet" message="Products will rank here" />}
        </div>

        <div className="bg-white/90 rounded-3xl p-6 shadow-lg">
          <h3 className="text-base text-[#2a2420] font-light mb-4 flex items-center gap-2"><Users size={16} className="text-[#8b7355]" /> Recent Users</h3>
          {(recentUsers || []).length > 0 ? (
            <div className="space-y-3">
              {recentUsers.map((u) => (
                <div key={u._id} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#8b7355]/20 to-[#8b7355]/10 flex items-center justify-center shrink-0">
                    <span className="text-xs text-[#8b7355] font-light">{u.name?.charAt(0)?.toUpperCase()}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-[#2a2420] font-light truncate">{u.name}</p>
                    <p className="text-[10px] text-[#8b7355] font-light">{timeAgo(u.createdAt)}</p>
                  </div>
                  {u.onboardingCompleted ? <Badge color="green">onboarded</Badge> : <Badge color="amber">pending</Badge>}
                </div>
              ))}
            </div>
          ) : <EmptyState icon={Users} title="No users yet" message="" />}
        </div>

        <div className="bg-white/90 rounded-3xl p-6 shadow-lg">
          <h3 className="text-base text-[#2a2420] font-light mb-4 flex items-center gap-2">
            <AlertTriangle size={16} className="text-red-500" /> Failed Analyses
          </h3>
          {(recentFailedAnalyses || []).length > 0 ? (
            <div className="space-y-3">
              {recentFailedAnalyses.map((a) => (
                <div key={a._id} className="p-3 bg-red-50 rounded-xl border border-red-100">
                  <p className="text-xs text-[#2a2420] font-light">{a.user?.name || 'Unknown user'}</p>
                  <p className="text-[10px] text-red-600 font-light mt-0.5 line-clamp-2">{a.errorMessage || 'Unknown error'}</p>
                  <p className="text-[10px] text-[#8b7355] mt-1">{timeAgo(a.createdAt)}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8">
              <CheckCircle size={28} className="text-green-400 mb-2" />
              <p className="text-xs text-[#5a5450] font-light">No failed analyses 🎉</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
