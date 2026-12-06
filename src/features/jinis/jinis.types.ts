import type { z } from 'zod'

import type { PaginatedList } from '#/lib/pagination'

import type {
  createJinisSchema,
  jinisIdSchema,
  jinisTypeSchema,
  jinisViewSchema,
  listJinisSchema,
  jinisSearchSchema,
  jinisSlNoSortSchema,
  settleJinisSchema,
  updateJinisSchema,
} from './jinis.schema'

export type JinisType = z.infer<typeof jinisTypeSchema>
export type CreateJinisInput = z.infer<typeof createJinisSchema>
export type UpdateJinisInput = z.infer<typeof updateJinisSchema>
export type JinisIdInput = z.infer<typeof jinisIdSchema>
export type ListJinisInput = z.infer<typeof listJinisSchema>
export type JinisSearch = z.infer<typeof jinisSearchSchema>
export type JinisView = z.infer<typeof jinisViewSchema>
export type JinisSlNoSort = z.infer<typeof jinisSlNoSortSchema>
export type SettleJinisInput = z.infer<typeof settleJinisSchema>

export type ActiveJinisWeights = {
  goldWeight: string
  silverWeight: string
}

export type JinisLinkOption = {
  id: string
  slNo: number
  name: string
}

export type JinisCalculatorLookupOption = JinisLinkOption & {
  credit: number
  date: Date | string
  active: boolean
}

export type JinisRecord = {
  id: string
  slNo: number
  name: string
  fatherName: string
  phoneNo: string
  credit: number
  address: string | null
  type: JinisType
  goldWeight: string | null
  silverWeight: string | null
  goldDetails: string | null
  silverDetails: string | null
  date: Date | string
  active: boolean
  settledAt: Date | string | null
  createdById?: string
  createdAt?: Date | string
  updatedAt?: Date | string
}

export type JinisListSummary = {
  credit: number
  goldWeight: string
  silverWeight: string
}

export type JinisListResult = PaginatedList<JinisRecord> & {
  allCount: number
  activeCount: number
  summary: JinisListSummary
}
