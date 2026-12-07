import { formatCalendarDate } from '#/lib/calendar-date'
import { useDebouncedFilterDraft } from '#/lib/use-debounced-filter-draft'
import { useState, type ReactNode } from 'react'
import { ChevronDownIcon, FilterIcon, XIcon } from 'lucide-react'

import {
  compactFilters,
  countActiveFilters,
  interestFilterChips,
  removeFilter,
  type InterestFilterValues,
} from '#/features/interest/interest.filters'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Collapsible,
  CollapsibleContent,
} from '@/components/ui/collapsible'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

type AdvanceSearchFilterProps = {
  filters: InterestFilterValues
  onChange: (filters: InterestFilterValues) => void
  totalCount: number
  pending?: boolean
}

function formatFilterDate(value?: string) {
  if (!value) return null
  const formatted = formatCalendarDate(value, '')
  return formatted || value
}

function rangeTip(filters: InterestFilterValues) {
  const exact = formatFilterDate(filters.date)
  const from = formatFilterDate(filters.from)
  const to = formatFilterDate(filters.to)

  if (exact) return `on ${exact}`
  if (from && to) return `from ${from} to ${to}`
  if (from) return `from ${from}`
  if (to) return `until ${to}`
  return null
}

function isDateChip(key: keyof InterestFilterValues) {
  return key === 'date' || key === 'from' || key === 'to'
}

function FilterCountTip({
  text,
  children,
}: {
  text: string
  children: ReactNode
}) {
  return (
    <Tooltip>
      <TooltipTrigger className="inline-flex cursor-default" render={<span />}>
        {children}
      </TooltipTrigger>
      <TooltipContent>{text}</TooltipContent>
    </Tooltip>
  )
}

export function AdvanceSearchFilter({
  filters,
  onChange,
  totalCount,
  pending = false,
}: AdvanceSearchFilterProps) {
  const [open, setOpen] = useState(false)
  const { draft, setDraft, commit } = useDebouncedFilterDraft(filters, onChange)
  const filterCount = countActiveFilters(filters)
  const draftCount = countActiveFilters(draft)
  const chips = interestFilterChips(filters)
  const rangeLabel = rangeTip(filters)
  const countTip = rangeLabel
    ? `${totalCount} matching ${rangeLabel}`
    : `${totalCount} matching`

  function updateDraft<Key extends keyof InterestFilterValues>(
    key: Key,
    value: InterestFilterValues[Key] | undefined,
  ) {
    setDraft((current) => compactFilters({ ...current, [key]: value }))
  }

  return (
    <TooltipProvider>
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            className="bg-background"
            onClick={() => setOpen((current) => !current)}
          >
            <FilterIcon />
            Filters
            {filterCount > 0 ? <Badge>{filterCount}</Badge> : null}
            <ChevronDownIcon
              className={
                open ? 'rotate-180 transition-transform' : 'transition-transform'
              }
            />
          </Button>
          <FilterCountTip text={countTip}>
            <Badge variant="outline">{totalCount} matching</Badge>
          </FilterCountTip>
          {pending ? <Spinner /> : null}
          {filterCount > 0 || draftCount > 0 ? (
            <Button type="button" variant="ghost" onClick={() => commit({})}>
              Clear filters
            </Button>
          ) : null}
        </div>

        {chips.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {chips.map((chip) => {
              const badge = (
                <Badge variant="secondary">
                  {chip.label}
                  <button
                    type="button"
                    className="rounded-full outline-none hover:text-foreground"
                    aria-label={`Remove ${chip.label}`}
                    onClick={() => commit(removeFilter(filters, chip.key))}
                  >
                    <XIcon />
                  </button>
                </Badge>
              )

              return (
                <span key={chip.key}>
                  {isDateChip(chip.key) ? (
                    <FilterCountTip text={countTip}>{badge}</FilterCountTip>
                  ) : (
                    badge
                  )}
                </span>
              )
            })}
          </div>
        ) : null}

        <Collapsible open={open} onOpenChange={setOpen}>
          <CollapsibleContent>
            <Card className="shadow-none ring-foreground/10">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Advanced search</CardTitle>
              </CardHeader>
              <CardContent>
                <FieldGroup className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <Field>
                    <FieldLabel htmlFor="filter-personName">Person</FieldLabel>
                    <Input
                      id="filter-personName"
                      placeholder="Partial match"
                      value={draft.personName ?? ''}
                      onChange={(event) =>
                        updateDraft(
                          'personName',
                          event.target.value || undefined,
                        )
                      }
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="filter-amountMin">Amount min</FieldLabel>
                    <Input
                      id="filter-amountMin"
                      type="number"
                      min="0"
                      placeholder="Min"
                      value={draft.amountMin ?? ''}
                      onChange={(event) =>
                        updateDraft(
                          'amountMin',
                          event.target.value
                            ? Number(event.target.value)
                            : undefined,
                        )
                      }
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="filter-amountMax">Amount max</FieldLabel>
                    <Input
                      id="filter-amountMax"
                      type="number"
                      min="0"
                      placeholder="Max"
                      value={draft.amountMax ?? ''}
                      onChange={(event) =>
                        updateDraft(
                          'amountMax',
                          event.target.value
                            ? Number(event.target.value)
                            : undefined,
                        )
                      }
                    />
                  </Field>
                  <Field>
                    <FilterCountTip text={countTip}>
                      <FieldLabel htmlFor="filter-date">Date</FieldLabel>
                    </FilterCountTip>
                    <Input
                      id="filter-date"
                      type="date"
                      value={draft.date ?? ''}
                      onChange={(event) =>
                        updateDraft('date', event.target.value || undefined)
                      }
                    />
                  </Field>
                  <Field>
                    <FilterCountTip text={countTip}>
                      <FieldLabel htmlFor="filter-from">From</FieldLabel>
                    </FilterCountTip>
                    <Input
                      id="filter-from"
                      type="date"
                      value={draft.from ?? ''}
                      onChange={(event) =>
                        updateDraft('from', event.target.value || undefined)
                      }
                    />
                  </Field>
                  <Field>
                    <FilterCountTip text={countTip}>
                      <FieldLabel htmlFor="filter-to">To</FieldLabel>
                    </FilterCountTip>
                    <Input
                      id="filter-to"
                      type="date"
                      value={draft.to ?? ''}
                      onChange={(event) =>
                        updateDraft('to', event.target.value || undefined)
                      }
                    />
                  </Field>
                </FieldGroup>
              </CardContent>
            </Card>
          </CollapsibleContent>
        </Collapsible>
      </div>
    </TooltipProvider>
  )
}
