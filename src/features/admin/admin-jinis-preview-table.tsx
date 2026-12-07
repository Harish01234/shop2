import { formatCalendarDate } from '#/lib/calendar-date'
import { formatJinisCredit, formatJinisWeight } from '#/features/jinis/jinis.utils'
import { DataTableFrame, numericCellClass } from '@/components/data-table-frame'

import type { CsvJinisPreviewRow } from './admin.csv'
import { Badge } from '@/components/ui/badge'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@/components/ui/empty'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export function AdminJinisPreviewTable({
  records,
}: {
  records: CsvJinisPreviewRow[]
}) {
  if (records.length === 0) {
    return (
      <Empty className="rounded-xl border border-dashed border-border">
        <EmptyHeader>
          <EmptyTitle>No rows found</EmptyTitle>
          <EmptyDescription>
            Upload a CSV with Sl no and credit.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <DataTableFrame>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Row</TableHead>
            <TableHead>Sl no</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Father's Name</TableHead>
            <TableHead>Date</TableHead>
            <TableHead className="text-right">Credit</TableHead>
            <TableHead className="text-right">Gold wet</TableHead>
            <TableHead className="text-right">Silver wet</TableHead>
            <TableHead>Address</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {records.map((record) => (
            <TableRow key={record.rowNumber}>
              <TableCell>{record.rowNumber}</TableCell>
              <TableCell>{record.slNo ?? '—'}</TableCell>
              <TableCell>{record.name || '—'}</TableCell>
              <TableCell>{record.fatherName || '—'}</TableCell>
              <TableCell>
                {record.date && record.date !== '1970-01-01'
                  ? formatCalendarDate(record.date)
                  : '—'}
              </TableCell>
              <TableCell className={numericCellClass}>
                {record.credit ? formatJinisCredit(record.credit) : '—'}
              </TableCell>
              <TableCell className={numericCellClass}>
                {formatJinisWeight(record.goldWeight) ?? '—'}
              </TableCell>
              <TableCell className={numericCellClass}>
                {formatJinisWeight(record.silverWeight) ?? '—'}
              </TableCell>
              <TableCell>{record.address || '—'}</TableCell>
              <TableCell>
                {record.error ? (
                  <Badge variant="destructive">{record.error}</Badge>
                ) : (
                  <Badge>Ready</Badge>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </DataTableFrame>
  )
}
