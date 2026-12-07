import { formatCalendarDate } from '#/lib/calendar-date'
import { formatJinisWeight } from '#/features/jinis/jinis.utils'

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
    <div className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/15">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Row</TableHead>
            <TableHead>Sl no</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Father's Name</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Credit</TableHead>
            <TableHead>Gold wet</TableHead>
            <TableHead>Silver wet</TableHead>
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
              <TableCell>
                {record.credit
                  ? record.credit.toLocaleString('en-IN')
                  : '—'}
              </TableCell>
              <TableCell>{formatJinisWeight(record.goldWeight) ?? '—'}</TableCell>
              <TableCell>{formatJinisWeight(record.silverWeight) ?? '—'}</TableCell>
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
    </div>
  )
}
