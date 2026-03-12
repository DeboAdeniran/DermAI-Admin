export default function EmptyState({ icon: Icon, title, message }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-2xl bg-[#f0ede8] flex items-center justify-center mb-4">
        <Icon size={28} className="text-[#8b7355]/40" />
      </div>
      <p className="text-base text-[#2a2420] font-light mb-1">{title}</p>
      <p className="text-sm text-[#8b7355] font-light">{message}</p>
    </div>
  )
}
