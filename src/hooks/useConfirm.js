import { useState, useCallback } from 'react'

/**
 * hooks/useConfirm.js
 * Manages the state for a single shared ConfirmDialog.
 * Usage:
 *   const { confirmState, confirm, closeConfirm } = useConfirm()
 *   confirm({
 *     title: 'Delete?',
 *     message: 'This cannot be undone.',
 *     danger: true,
 *     onConfirm: async () => { ... }
 *   })
 */
export function useConfirm() {
  const [confirmState, setConfirmState] = useState({ open: false })

  const confirm = useCallback((opts) => {
    setConfirmState({ open: true, ...opts })
  }, [])

  const closeConfirm = useCallback(() => {
    setConfirmState({ open: false })
  }, [])

  return { confirmState, confirm, closeConfirm }
}
