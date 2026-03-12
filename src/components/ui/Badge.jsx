const styles = {
  default: 'bg-[#8b7355]/10 text-[#8b7355]',
  green:   'bg-green-100 text-green-700',
  red:     'bg-red-100 text-red-700',
  amber:   'bg-amber-100 text-amber-700',
  blue:    'bg-blue-100 text-blue-700',
  purple:  'bg-purple-100 text-purple-700',
}
export default function Badge({ children, color = 'default' }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-light ${styles[color] || styles.default}`}>
      {children}
    </span>
  )
}
