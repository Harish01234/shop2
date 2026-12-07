import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { AlertCircleIcon } from 'lucide-react'

import { parseDateInput } from '#/lib/calendar-date'
import { AdminJinisPreviewTable } from '#/features/admin/admin-jinis-preview-table'
import { parseJinisCsv, type CsvJinisPreviewRow } from '#/features/admin/admin.csv'
import {
  compareJinisImportRows,
  countJinisExcludedByCutoff,
  filterJinisMigrationRows,
  type JinisMigrationMode,
} from '#/features/admin/admin-jinis-migration'
import { importJinis } from '#/features/admin/admin.functions'
import { refetchAdminOverview } from '#/features/admin/admin.queries'
import {
  useMigrationCsvDateOrder,
} from '#/features/admin/component/admin-migration-date-format-field'
import {
  useAdminOverview,
  useDeleteAllJinis,
} from '#/features/admin/admin.hooks'
import { refetchJinisLists } from '#/features/jinis/jinis.queries'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'

const IMPORT_BATCH_SIZE = 200

type ImportProgress = {
  total: number
  processed: number
  imported: number
  skipped: number
  failed: number
}

export const Route = createFileRoute('/admin/migration/')({
  component: AdminJinisMigrationPage,
})

function AdminJinisMigrationPage() {
  const queryClient = useQueryClient()
  const importJinisFn = useServerFn(importJinis)
  const overviewQuery = useAdminOverview()
  const deleteAllJinisMutation = useDeleteAllJinis()
  const { dateOrder } = useMigrationCsvDateOrder()
  const [fileName, setFileName] = useState<string | null>(null)
  const [csvText, setCsvText] = useState<string | null>(null)
  const [rows, setRows] = useState<CsvJinisPreviewRow[]>([])
  const [parseError, setParseError] = useState<string | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [mode, setMode] = useState<JinisMigrationMode>('full')
  const [lastSlNo, setLastSlNo] = useState('')
  const [importing, setImporting] = useState(false)
  const [importError, setImportError] = useState<string | null>(null)
  const [progress, setProgress] = useState<ImportProgress | null>(null)

  const cutoff = Number(lastSlNo)
  const cutoffReady =
    lastSlNo.trim() !== '' && Number.isInteger(cutoff) && cutoff >= 0
  const previewRows =
    mode === 'partial'
      ? cutoffReady
        ? filterJinisMigrationRows(rows, 'partial', cutoff)
        : []
      : filterJinisMigrationRows(rows, 'full', null)
  const selectedRows =
    mode === 'partial'
      ? previewRows.filter((row) => !row.error)
      : previewRows.filter((row) => !row.error).sort(compareJinisImportRows)
  const failedRows = previewRows.filter((row) => row.error)
  const excludedByCutoff =
    mode === 'partial' && cutoffReady
      ? countJinisExcludedByCutoff(rows, cutoff)
      : 0
  const missingSerial =
    mode === 'partial' && cutoffReady
      ? rows.filter((row) => row.slNo == null).length
      : 0
  const jinisCount = overviewQuery.data?.jinisCount ?? 0

  useEffect(() => {
    if (!csvText) return
    try {
      const parsed = parseJinisCsv(csvText, { dateOrder })
      setParseError(null)
      setRows(parsed)
    } catch (error) {
      setRows([])
      setParseError(
        error instanceof Error
          ? error.message
          : 'Could not read this CSV file.',
      )
    }
  }, [csvText, dateOrder])

  async function handleFile(file: File | undefined) {
    setParseError(null)
    setRows([])
    setCsvText(null)
    setFileName(null)

    if (!file) return

    const text = await file.text()
    setFileName(file.name)
    setCsvText(text)
  }

  async function confirmImport() {
    setConfirmOpen(false)
    setImportError(null)
    const queue = selectedRows
    const next: ImportProgress = {
      total: queue.length + failedRows.length,
      processed: 0,
      imported: 0,
      skipped: 0,
      failed: failedRows.length,
    }
    setProgress(next)
    setImporting(true)

    try {
      for (let index = 0; index < queue.length; index += IMPORT_BATCH_SIZE) {
        const batch = queue.slice(index, index + IMPORT_BATCH_SIZE)
        const result = await importJinisFn({
          data: {
            rows: batch.map((row) => ({
              slNo: row.slNo as number,
              name: row.name,
              fatherName: row.fatherName,
              date: parseDateInput(row.date),
              credit: row.credit as number,
              phoneNo: row.phoneNo,
              goldWeight: row.goldWeight,
              silverWeight: row.silverWeight,
              address: row.address,
            })),
          },
        })
        next.processed += batch.length
        next.imported += result.imported
        next.skipped += result.skipped
        setProgress({ ...next })
      }
      setRows([])
      setCsvText(null)
      setFileName(null)
    } catch (error) {
      next.failed += queue.length - next.processed
      setProgress({ ...next })
      setImportError(
        error instanceof Error
          ? error.message
          : 'Import stopped. Run it again to continue from the rows that were not saved.',
      )
    } finally {
      setImporting(false)
      await Promise.all([
        refetchJinisLists(queryClient),
        refetchAdminOverview(queryClient),
      ])
    }
  }

  async function confirmDeleteAll() {
    setDeleteOpen(false)
    await deleteAllJinisMutation.mutateAsync().catch(() => {})
  }

  return (
    <div className="flex flex-col gap-6">
      <Card className="max-w-xl shadow-none">
        <CardHeader>
          <CardTitle>Upload Jinis CSV</CardTitle>
          <CardDescription>
            Header row can sit below totals. Needed columns: Sl no and credit.
            Name, Father&apos;s Name, and Date are optional.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <Input
            type="file"
            accept=".csv,text/csv"
            onChange={(event) => {
              void handleFile(event.target.files?.[0])
              event.target.value = ''
            }}
          />
          {fileName ? (
            <p className="text-sm text-muted-foreground">{fileName}</p>
          ) : null}
        </CardContent>
      </Card>

      <Card className="max-w-xl shadow-none">
        <CardHeader>
          <CardTitle>Delete all Jinis</CardTitle>
          <CardDescription>
            Remove every Jinis record in one go, including linked payments.
            Use this before a fresh import.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            type="button"
            variant="destructive"
            disabled={jinisCount === 0 || deleteAllJinisMutation.isPending}
            onClick={() => setDeleteOpen(true)}
          >
            {deleteAllJinisMutation.isPending ? <Spinner /> : null}
            Delete all {jinisCount} Jinis
          </Button>
        </CardContent>
      </Card>

      {parseError ? (
        <Alert variant="destructive">
          <AlertCircleIcon />
          <AlertTitle>Could not read CSV</AlertTitle>
          <AlertDescription>{parseError}</AlertDescription>
        </Alert>
      ) : null}

      {rows.length > 0 ? (
        <>
          <Card className="max-w-xl shadow-none">
            <CardHeader>
              <CardTitle>Import mode</CardTitle>
              <CardDescription>
                Full import keeps every valid row. Partial import continues
                after the last serial number already migrated.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="inline-flex w-fit rounded-lg border border-border p-0.5">
                <Button
                  type="button"
                  size="sm"
                  variant={mode === 'full' ? 'default' : 'ghost'}
                  aria-pressed={mode === 'full'}
                  onClick={() => setMode('full')}
                  disabled={importing}
                >
                  Full migration
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={mode === 'partial' ? 'default' : 'ghost'}
                  aria-pressed={mode === 'partial'}
                  onClick={() => setMode('partial')}
                  disabled={importing}
                >
                  Partial migration
                </Button>
              </div>
              {mode === 'partial' ? (
                <Field>
                  <FieldLabel htmlFor="lastSlNo">
                    Last serial number already migrated
                  </FieldLabel>
                  <Input
                    id="lastSlNo"
                    type="number"
                    min="0"
                    inputMode="numeric"
                    placeholder="8527"
                    value={lastSlNo}
                    disabled={importing}
                    onChange={(event) => setLastSlNo(event.target.value)}
                  />
                </Field>
              ) : null}
            </CardContent>
          </Card>

          {mode === 'partial' && !cutoffReady ? (
            <p className="text-sm text-muted-foreground">
              Enter the last migrated serial number to preview later records.
            </p>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">
                  {mode === 'partial' ? previewRows.length : rows.length} eligible
                  {failedRows.length ? ` · ${failedRows.length} with errors` : ''}
                  {mode === 'partial'
                    ? ` · ${excludedByCutoff} excluded by cutoff`
                    : ''}
                  {missingSerial
                    ? ` · ${missingSerial} without a serial number`
                    : ''}
                </p>
                <Button
                  type="button"
                  disabled={selectedRows.length === 0 || importing}
                  onClick={() => setConfirmOpen(true)}
                >
                  {importing ? <Spinner /> : null}
                  Import {selectedRows.length} Jinis
                </Button>
              </div>
              {mode === 'partial' ? (
                <p className="text-sm text-muted-foreground">
                  Showing serial numbers above {cutoff}. Rows at or below that
                  number stay out of this preview. Serial numbers already in
                  the database are still skipped when you import.
                </p>
              ) : null}
              {previewRows.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No records have a serial number above {cutoff}.
                </p>
              ) : (
                <AdminJinisPreviewTable records={previewRows} />
              )}
            </>
          )}
        </>
      ) : null}

      {progress ? (
        <Card className="max-w-xl shadow-none">
          <CardHeader>
            <CardTitle>Import progress</CardTitle>
            <CardDescription>
              Skipped means that serial number is already in the database.
              Rows excluded by the cutoff are not imported and are not counted
              here.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-5">
            <ProgressStat label="Total" value={progress.total} />
            <ProgressStat label="Processed" value={progress.processed} />
            <ProgressStat label="Imported" value={progress.imported} />
            <ProgressStat label="Already saved" value={progress.skipped} />
            <ProgressStat label="Failed" value={progress.failed} />
          </CardContent>
        </Card>
      ) : null}

      {importError ? (
        <Alert variant="destructive">
          <AlertCircleIcon />
          <AlertTitle>Import stopped</AlertTitle>
          <AlertDescription>{importError}</AlertDescription>
        </Alert>
      ) : null}

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Import these Jinis?</AlertDialogTitle>
            <AlertDialogDescription>
              {selectedRows.length} rows will be added in serial-number order.
              {mode === 'partial' ? ` Only serial numbers above ${cutoff} are included.` : ''}
              {' '}Existing serial numbers are not imported again.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              className={cn(
                buttonVariants({ variant: 'outline' }),
                'bg-background',
              )}
            >
              Cancel
            </AlertDialogCancel>
            <Button
              type="button"
              disabled={importing}
              onClick={() => void confirmImport()}
            >
              {importing ? <Spinner /> : null}
              Import
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={deleteOpen}
        onOpenChange={(open) => {
          if (!open && !deleteAllJinisMutation.isPending) {
            setDeleteOpen(false)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete all Jinis?</AlertDialogTitle>
            <AlertDialogDescription>
              {jinisCount} Jinis will be removed permanently, including linked
              payments. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              className={cn(
                buttonVariants({ variant: 'outline' }),
                'bg-background',
              )}
              disabled={deleteAllJinisMutation.isPending}
            >
              Cancel
            </AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              disabled={deleteAllJinisMutation.isPending}
              onClick={() => void confirmDeleteAll()}
            >
              {deleteAllJinisMutation.isPending ? <Spinner /> : null}
              Delete all
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

function ProgressStat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-medium tabular-nums">{value}</p>
    </div>
  )
}
