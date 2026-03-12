export default function Select({ label, children, className = '', ...props }) {
  return (
    <div className="space-y-1">
      {label && <label className="text-xs font-light text-[#5a5450]">{label}</label>}
      <select {...props}
        className={`w-full px-4 py-2.5 rounded-xl border border-[#e8e6e3] text-sm font-light text-[#2a2420] bg-[#faf9f7] outline-none focus:border-[#8b7355] transition-all ${className}`}>
        {children}
      </select>
    </div>
  )
}
