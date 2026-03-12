import { Loader } from 'lucide-react'
export default function Spinner({ size = 20, className = '' }) {
  return <Loader size={size} className={`animate-spin text-[#8b7355] ${className}`} />
}
