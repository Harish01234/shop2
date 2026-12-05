import { SearchIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from '@/components/ui/combobox'
import { InputGroupAddon } from '@/components/ui/input-group'

export type JinisSlNoOption = {
  id: string
  slNo: number
  name: string
  credit?: number
}

export function formatJinisCredit(credit: number) {
  return credit.toLocaleString('en-IN')
}

export function formatJinisSlNoOption(item: JinisSlNoOption) {
  const label = `#${item.slNo} · ${item.name}`
  if (typeof item.credit !== 'number') return label
  return `${label} · ${formatJinisCredit(item.credit)}`
}

export function mergeJinisSlNoOption(
  options: JinisSlNoOption[],
  selected?: JinisSlNoOption | null,
) {
  if (!selected) return options
  if (options.some((item) => item.id === selected.id)) return options
  return [selected, ...options]
}

type JinisSlNoComboboxProps = {
  id: string
  value: string
  onValueChange: (id: string) => void
  options: JinisSlNoOption[]
  placeholder: string
  searchPlaceholder: string
  emptyText: string
  disabled?: boolean
  onQueryChange?: (query: string) => void
}

export function JinisSlNoCombobox({
  id,
  value,
  onValueChange,
  options,
  placeholder,
  searchPlaceholder,
  emptyText,
  disabled,
  onQueryChange,
}: JinisSlNoComboboxProps) {
  const selected = options.find((item) => item.id === value) ?? null
  const showCredit = options.some((item) => typeof item.credit === 'number')

  return (
    <Combobox
      name={id}
      items={options}
      value={selected}
      onValueChange={(item) => onValueChange(item?.id ?? '')}
      itemToStringLabel={formatJinisSlNoOption}
      itemToStringValue={(item) => item.id}
      isItemEqualToValue={(a, b) => a.id === b.id}
      autoHighlight
      disabled={disabled}
    >
      <ComboboxTrigger
        id={id}
        render={
          <Button
            type="button"
            variant="outline"
            className="w-full justify-between font-normal data-placeholder:text-muted-foreground"
          />
        }
      >
        <span className="flex min-w-0 flex-1 items-center gap-2 text-left">
          {selected ? (
            <>
              <span className="shrink-0 text-muted-foreground tabular-nums">
                #{selected.slNo}
              </span>
              <span className="min-w-0 flex-1 truncate">{selected.name}</span>
              {typeof selected.credit === 'number' ? (
                <span className="shrink-0 font-medium tabular-nums">
                  {formatJinisCredit(selected.credit)}
                </span>
              ) : null}
            </>
          ) : (
            <ComboboxValue placeholder={placeholder} />
          )}
        </span>
      </ComboboxTrigger>
      <ComboboxContent className="min-w-(--anchor-width)">
        <ComboboxInput
          showTrigger={false}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          onChange={(event) => onQueryChange?.(event.currentTarget.value)}
        >
          <InputGroupAddon align="inline-start">
            <SearchIcon />
          </InputGroupAddon>
        </ComboboxInput>
        <ComboboxEmpty>{emptyText}</ComboboxEmpty>
        {showCredit ? (
          <div className="flex items-center gap-2.5 border-b border-border/70 pt-2 pr-10 pb-1.5 pl-2.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
            <span className="w-14 shrink-0">SL</span>
            <span className="min-w-0 flex-1">Name</span>
            <span className="w-24 shrink-0 text-right">Credit</span>
          </div>
        ) : null}
        <ComboboxList>
          {(item: JinisSlNoOption) => (
            <ComboboxItem
              key={item.id}
              value={item}
              className="gap-2.5 py-2 pr-9 [&_span.absolute]:top-1/2 [&_span.absolute]:-translate-y-1/2"
            >
              <span className="w-14 shrink-0 text-xs font-medium text-muted-foreground tabular-nums">
                #{item.slNo}
              </span>
              <span className="min-w-0 flex-1 truncate font-medium">
                {item.name}
              </span>
              {typeof item.credit === 'number' ? (
                <span className="w-24 shrink-0 text-right text-sm font-semibold tabular-nums">
                  {formatJinisCredit(item.credit)}
                </span>
              ) : null}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
