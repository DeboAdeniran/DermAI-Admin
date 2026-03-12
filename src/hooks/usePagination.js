import { useState, useCallback } from 'react'

/**
 * hooks/usePagination.js
 * Manages page/limit state and exposes helpers.
 */
export function usePagination(initialLimit = 20) {
  const [page, setPage]   = useState(1)
  const [pages, setPages] = useState(1)
  const [total, setTotal] = useState(0)
  const limit = initialLimit

  const setFromResponse = useCallback((pagination) => {
    if (!pagination) return
    setPages(pagination.pages ?? 1)
    setTotal(pagination.total ?? 0)
  }, [])

  const goTo    = useCallback((p) => setPage(p), [])
  const reset   = useCallback(() => setPage(1), [])

  return { page, pages, total, limit, goTo, reset, setFromResponse }
}
