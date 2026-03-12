export default function Input({ label, error, className = '', ...props }) {
  return (
    <div className="space-y-1">
      {label && <label className="text-xs font-light text-[#5a5450]">{label}</label>}
      <input {...props}
        className={`w-full px-4 py-2.5 rounded-xl border text-sm font-light text-[#2a2420] bg-[#faf9f7] outline-none transition-all
          ${error ? 'border-red-300 focus:border-red-400' : 'border-[#e8e6e3] focus:border-[#8b7355]'} ${className}`} />
      {error && <p className="text-xs text-red-500 font-light">{error}</p>}
    </div>
  )
}
