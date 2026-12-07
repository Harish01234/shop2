import assert from 'node:assert/strict'
import test from 'node:test'

import type { CsvJinisPreviewRow } from './admin.csv.ts'
import {
  countJinisExcludedByCutoff,
  filterJinisMigrationRows,
} from './admin-jinis-migration.ts'

function row(
  partial: Pick<CsvJinisPreviewRow, 'rowNumber' | 'slNo'> &
    Partial<CsvJinisPreviewRow>,
): CsvJinisPreviewRow {
  return {
    name: 'Name',
    fatherName: 'Father',
    date: '2026-01-01',
    credit: 1000,
    phoneNo: '1',
    goldWeight: null,
    silverWeight: null,
    address: null,
    error: null,
    ...partial,
  }
}

const rows = [
  row({ rowNumber: 2, slNo: 9000 }),
  row({ rowNumber: 3, slNo: 8527 }),
  row({ rowNumber: 4, slNo: 1000 }),
  row({ rowNumber: 6, slNo: 8600 }),
  row({ rowNumber: 5, slNo: 8600, error: 'Credit is invalid', credit: null }),
  row({ rowNumber: 7, slNo: null, error: 'Serial no is missing' }),
]

test('full migration keeps every CSV row in file order', () => {
  const filtered = filterJinisMigrationRows(rows, 'full', 8527)
  assert.deepEqual(
    filtered.map((item) => item.rowNumber),
    [2, 3, 4, 6, 5, 7],
  )
})

test('partial migration previews only serial numbers above the cutoff', () => {
  const filtered = filterJinisMigrationRows(rows, 'partial', 8527)
  assert.deepEqual(
    filtered.map((item) => [item.slNo, item.rowNumber]),
    [
      [8600, 5],
      [8600, 6],
      [9000, 2],
    ],
  )
  assert.equal(countJinisExcludedByCutoff(rows, 8527), 2)
})
