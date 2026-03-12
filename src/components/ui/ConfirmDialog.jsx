import Modal from './Modal.jsx'
import Spinner from './Spinner.jsx'

export default function ConfirmDialog({ open, onClose, onConfirm, title, message, danger = true, loading = false }) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <p className="text-sm text-[#5a5450] font-light mb-6">{message}</p>
      <div className="flex gap-3 justify-end">
        <button onClick={onClose} disabled={loading}
          className="px-5 py-2.5 rounded-xl text-sm font-light text-[#5a5450] bg-[#f0ede8] hover:bg-[#e8e6e3] transition-colors disabled:opacity-60">
          Cancel
        </button>
        <button onClick={onConfirm} disabled={loading}
          className={`px-5 py-2.5 rounded-xl text-sm font-light text-white flex items-center gap-2 transition-colors disabled:opacity-60 ${danger ? 'bg-red-500 hover:bg-red-600' : 'bg-[#8b7355] hover:bg-[#6d5a43]'}`}>
          {loading && <Spinner size={14} className="text-white" />}
          Confirm
        </button>
      </div>
    </Modal>
  )
}
