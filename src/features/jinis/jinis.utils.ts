import type { JinisType } from './jinis.types'
import { toDateInput } from '#/lib/calendar-date'

export const JINIS_CREATE_DRAFT = {
  name: 'NA',
  fatherName: 'NA',
  phoneNo: 'NA',
  credit: 0,
  type: 'GOLD' as JinisType,
  address: '',
  goldDetails: '',
  silverDetails: '',
  goldWeight: '',
  silverWeight: '',
} as const

export function createJinisFormDefaults() {
  return {
    ...JINIS_CREATE_DRAFT,
    date: toDateInput(new Date()),
    active: true,
  }
}

/** Show a stored gram string with 3 decimal places, without converting through a JS number. */
export function formatJinisWeight(value: string | null | undefined) {
  if (value == null || value.trim() === '') return null
  const match = /^(\d+)(?:\.(\d{1,3}))?$/.exec(value.trim())
  if (!match) return null
  const fraction = (match[2] ?? '').padEnd(3, '0')
  return `${match[1]}.${fraction} g`
}

export function formatJinisCredit(value: number) {
  return `₹${value.toLocaleString('en-IN')}`
}

/** Sum of a Decimal column. A null sum is zero, still at 3 decimal places. */
export function aggregateDecimal(
  value: { toFixed(digits: number): string } | null | undefined,
) {
  if (value == null) return '0.000'
  return value.toFixed(3)
}

export { getErrorMessage } from '#/lib/form-error'
