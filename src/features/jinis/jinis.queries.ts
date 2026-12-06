import { keepPreviousData, queryOptions, type QueryClient } from '@tanstack/react-query'

import { listQueryDefaults, detailQueryDefaults } from '#/lib/query-options'
import {
  getActiveJinisTotal,
  getActiveJinisWeights,
  getJinis,
  listJinis,
  listJinisCalculatorOptions,
  listJinisOptions,
} from './jinis.functions'
import {
  toListJinisInput,
  type JinisFilterValues,
} from './jinis.filters'
import type {
  JinisCalculatorLookupOption,
  JinisLinkOption,
  JinisListResult,
  ActiveJinisWeights,
  JinisRecord,
  JinisSlNoSort,
  JinisView,
  ListJinisInput,
} from './jinis.types'

export const jinisKeys = {
  all: ['jinis'] as const,
  lists: () => [...jinisKeys.all, 'list'] as const,
  list: (input: ListJinisInput) => [...jinisKeys.lists(), input] as const,
  linkOptions: (query = '') => [...jinisKeys.all, 'linkOptions', query] as const,
  calculatorLookup: (query = '') =>
    [...jinisKeys.all, 'calculatorLookup', query] as const,
  record: (id: string) => [...jinisKeys.all, 'record', id] as const,
  activeTotal: () => [...jinisKeys.all, 'activeTotal'] as const,
  activeWeights: () => [...jinisKeys.all, 'activeWeights'] as const,
}

export function jinisListQueryOptions(
  view: JinisView,
  filters: JinisFilterValues = {},
  page = 1,
  slNoSort: JinisSlNoSort = 'desc',
) {
  const input = toListJinisInput(view, filters, page, slNoSort)

  return queryOptions({
    queryKey: jinisKeys.list(input),
    queryFn: () => listJinis({ data: input }) as Promise<JinisListResult>,
    placeholderData: keepPreviousData,
    ...listQueryDefaults,
  })
}

export function jinisLinkOptionsQueryOptions(query = '') {
  return queryOptions({
    queryKey: jinisKeys.linkOptions(query),
    queryFn: () =>
      listJinisOptions({ data: { query: query || undefined } }) as Promise<
        JinisLinkOption[]
      >,
    staleTime: 0,
    refetchOnMount: true,
    refetchOnWindowFocus: false,
  })
}

export function jinisCalculatorLookupQueryOptions(query = '') {
  return queryOptions({
    queryKey: jinisKeys.calculatorLookup(query),
    queryFn: () =>
      listJinisCalculatorOptions({
        data: { query: query || undefined },
      }) as Promise<JinisCalculatorLookupOption[]>,
    staleTime: 0,
    refetchOnMount: true,
    refetchOnWindowFocus: false,
  })
}

export function jinisRecordQueryOptions(id: string) {
  return queryOptions({
    queryKey: jinisKeys.record(id),
    queryFn: () => getJinis({ data: { id } }) as Promise<JinisRecord>,
    ...detailQueryDefaults,
  })
}

export function activeJinisTotalQueryOptions() {
  return queryOptions({
    queryKey: jinisKeys.activeTotal(),
    queryFn: () => getActiveJinisTotal() as Promise<number>,
  })
}

export function activeJinisWeightsQueryOptions() {
  return queryOptions({
    queryKey: jinisKeys.activeWeights(),
    queryFn: () => getActiveJinisWeights() as Promise<ActiveJinisWeights>,
  })
}

export function refetchJinisLists(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: jinisKeys.lists() }),
    queryClient.invalidateQueries({
      queryKey: [...jinisKeys.all, 'linkOptions'],
    }),
    queryClient.invalidateQueries({ queryKey: jinisKeys.activeTotal() }),
    queryClient.invalidateQueries({ queryKey: jinisKeys.activeWeights() }),
  ])
}
