import { useEffect, useRef, useState } from 'react'

export const FILTER_DRAFT_DELAY_MS = 400

export type FilterDraftState<T> = {
  draft: T
  emittedKey: string
}

export function filterDraftKey<T>(value: T) {
  return JSON.stringify(value)
}

export function createFilterDraftState<T>(filters: T): FilterDraftState<T> {
  return {
    draft: filters,
    emittedKey: filterDraftKey(filters),
  }
}

/** Keep in-progress typing when the URL echoes the value we already sent. */
export function applyIncomingFilters<T>(
  state: FilterDraftState<T>,
  filters: T,
): FilterDraftState<T> {
  const filtersKey = filterDraftKey(filters)
  if (filtersKey === state.emittedKey) return state
  return {
    draft: filters,
    emittedKey: filtersKey,
  }
}

/** The latest draft to publish, or null when it already matches the URL. */
export function draftEmission<T>(state: FilterDraftState<T>, filters: T) {
  const nextKey = filterDraftKey(state.draft)
  if (nextKey === filterDraftKey(filters) || nextKey === state.emittedKey) {
    return null
  }
  return { next: state.draft, key: nextKey }
}

export function commitFilterDraft<T>(next: T): FilterDraftState<T> {
  return {
    draft: next,
    emittedKey: filterDraftKey(next),
  }
}

export function useDebouncedFilterDraft<T>(
  filters: T,
  onChange: (next: T) => void,
  delay = FILTER_DRAFT_DELAY_MS,
) {
  const [state, setState] = useState(() => createFilterDraftState(filters))
  const onChangeRef = useRef(onChange)
  const filtersRef = useRef(filters)
  const stateRef = useRef(state)
  onChangeRef.current = onChange
  filtersRef.current = filters
  stateRef.current = state
  const filtersKey = filterDraftKey(filters)

  useEffect(() => {
    setState((current) => applyIncomingFilters(current, filtersRef.current))
  }, [filtersKey])

  useEffect(() => {
    const emission = draftEmission(state, filtersRef.current)
    if (!emission) return

    const timer = window.setTimeout(() => {
      const current = stateRef.current
      if (filterDraftKey(current.draft) !== emission.key) return
      if (draftEmission(current, filtersRef.current) == null) return
      const next = { draft: current.draft, emittedKey: emission.key }
      stateRef.current = next
      setState(next)
      onChangeRef.current(current.draft)
    }, delay)

    return () => window.clearTimeout(timer)
  }, [state, filtersKey, delay])

  function setDraft(next: T | ((current: T) => T)) {
    setState((current) => ({
      ...current,
      draft:
        typeof next === 'function'
          ? (next as (current: T) => T)(current.draft)
          : next,
    }))
  }

  function commit(next: T) {
    setState(commitFilterDraft(next))
    onChangeRef.current(next)
  }

  return { draft: state.draft, setDraft, commit }
}
