import type { QueryClient, QueryKey } from '@tanstack/react-query'

/** Await list data during SSR. In the browser, prefetch without blocking navigation. */
export function loadListQuery<T extends { queryKey: QueryKey }>(
  queryClient: QueryClient,
  options: T,
) {
  if (import.meta.env.SSR) {
    return queryClient.ensureQueryData(
      options as Parameters<QueryClient['ensureQueryData']>[0],
    )
  }
  void queryClient.prefetchQuery(
    options as Parameters<QueryClient['prefetchQuery']>[0],
  )
}

/** Defaults for admin list tables — avoid refetch noise on tab focus. */
export const listQueryDefaults = {
  staleTime: 60_000,
  gcTime: 5 * 60_000,
  refetchOnWindowFocus: false,
} as const

/** Derived/preview totals — short cache, no focus refetch. */
export const previewQueryDefaults = {
  staleTime: 30_000,
  refetchOnWindowFocus: false,
} as const

/** Detail pages refreshed explicitly after mutations. */
export const detailQueryDefaults = {
  staleTime: 30_000,
  refetchOnWindowFocus: false,
} as const
