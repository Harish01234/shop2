import type { CsvJinisPreviewRow } from './admin.csv'

export type JinisMigrationMode = 'full' | 'partial'

export function compareJinisImportRows(
  a: CsvJinisPreviewRow,
  b: CsvJinisPreviewRow,
) {
  const slNo = (a.slNo ?? 0) - (b.slNo ?? 0)
  if (slNo !== 0) return slNo
  return a.rowNumber - b.rowNumber
}

/** Rows shown in the preview and used as the import source. */
export function filterJinisMigrationRows(
  rows: CsvJinisPreviewRow[],
  mode: JinisMigrationMode,
  cutoff: number | null,
) {
  if (mode === 'full' || cutoff == null) return rows
  return rows
    .filter((row) => row.slNo != null && row.slNo > cutoff)
    .sort(compareJinisImportRows)
}

export function countJinisExcludedByCutoff(
  rows: CsvJinisPreviewRow[],
  cutoff: number,
) {
  return rows.filter((row) => row.slNo != null && row.slNo <= cutoff).length
}
