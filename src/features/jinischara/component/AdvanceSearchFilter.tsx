import { ChevronDownIcon, FilterIcon, XIcon } from "lucide-react";
import { type ReactNode, useState } from "react";
import {
	compactFilters,
	countActiveFilters,
	type JinisCharaFilterValues,
	jinisCharaFilterChips,
	parseSlNoBound,
	removeFilter,
	slNoRangeError,
} from "#/features/jinischara/jinischara.filters";
import { formatCalendarDate } from "#/lib/calendar-date";
import { useDebouncedFilterDraft } from "#/lib/use-debounced-filter-draft";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/ui/tooltip";

type AdvanceSearchFilterProps = {
	filters: JinisCharaFilterValues;
	onChange: (filters: JinisCharaFilterValues) => void;
	totalCount: number;
	pending?: boolean;
};

function formatFilterDate(value?: string) {
	if (!value) return null;
	const formatted = formatCalendarDate(value, "");
	return formatted || value;
}

function rangeTip(filters: JinisCharaFilterValues) {
	const exact = formatFilterDate(filters.date);
	const from = formatFilterDate(filters.from);
	const to = formatFilterDate(filters.to);

	if (exact) return `on ${exact}`;
	if (from && to) return `from ${from} to ${to}`;
	if (from) return `from ${from}`;
	if (to) return `until ${to}`;
	return null;
}

function isDateChip(key: keyof JinisCharaFilterValues | "slNoRange") {
	return key === "date" || key === "from" || key === "to";
}

function slNoBoundFromInput(value: string) {
	const digits = value.replace(/\D/g, "");
	if (!digits) return undefined;
	return parseSlNoBound(digits);
}

function FilterCountTip({
	text,
	children,
}: {
	text: string;
	children: ReactNode;
}) {
	return (
		<Tooltip>
			<TooltipTrigger className="inline-flex cursor-default" render={<span />}>
				{children}
			</TooltipTrigger>
			<TooltipContent>{text}</TooltipContent>
		</Tooltip>
	);
}

export function AdvanceSearchFilter({
	filters,
	onChange,
	totalCount,
	pending = false,
}: AdvanceSearchFilterProps) {
	const [open, setOpen] = useState(false);
	const { draft, setDraft, commit } = useDebouncedFilterDraft(
		filters,
		onChange,
	);
	const filterCount = countActiveFilters(filters);
	const draftCount = countActiveFilters(draft);
	const chips = jinisCharaFilterChips(filters);
	const slNoError = slNoRangeError(draft.slNoFrom, draft.slNoTo);
	const rangeLabel = rangeTip(filters);
	const countTip = rangeLabel
		? `${totalCount} matching ${rangeLabel}`
		: `${totalCount} matching`;

	function updateDraft<Key extends keyof JinisCharaFilterValues>(
		key: Key,
		value: JinisCharaFilterValues[Key] | undefined,
	) {
		setDraft((current) => compactFilters({ ...current, [key]: value }));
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
								open
									? "rotate-180 transition-transform"
									: "transition-transform"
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
							);

							return (
								<span key={chip.key}>
									{isDateChip(chip.key) ? (
										<FilterCountTip text={countTip}>{badge}</FilterCountTip>
									) : (
										badge
									)}
								</span>
							);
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
										<FieldLabel htmlFor="filter-slNo">Sl no</FieldLabel>
										<Input
											id="filter-slNo"
											inputMode="numeric"
											placeholder="Exact or partial"
											value={draft.slNo ?? ""}
											onChange={(event) =>
												updateDraft("slNo", event.target.value || undefined)
											}
										/>
									</Field>
									<Field className="sm:col-span-2">
										<FieldLabel id="filter-slNo-range-label">
											Sl no range
										</FieldLabel>
										<div className="flex items-end gap-2">
											<div className="min-w-0 flex-1">
												<FieldLabel
													htmlFor="filter-slNoFrom"
													className="mb-1.5 text-xs text-muted-foreground"
												>
													From
												</FieldLabel>
												<Input
													id="filter-slNoFrom"
													type="text"
													inputMode="numeric"
													placeholder="1200"
													aria-labelledby="filter-slNo-range-label"
													autoComplete="off"
													value={draft.slNoFrom ?? ""}
													onChange={(event) => {
														const next = slNoBoundFromInput(event.target.value);
														if (
															event.target.value.replace(/\D/g, "") &&
															next === undefined
														) {
															return;
														}
														updateDraft("slNoFrom", next);
													}}
													className="tabular-nums"
												/>
											</div>
											<span className="pb-2 text-sm text-muted-foreground">
												to
											</span>
											<div className="min-w-0 flex-1">
												<FieldLabel
													htmlFor="filter-slNoTo"
													className="mb-1.5 text-xs text-muted-foreground"
												>
													To
												</FieldLabel>
												<Input
													id="filter-slNoTo"
													type="text"
													inputMode="numeric"
													placeholder="1250"
													aria-labelledby="filter-slNo-range-label"
													autoComplete="off"
													value={draft.slNoTo ?? ""}
													onChange={(event) => {
														const next = slNoBoundFromInput(event.target.value);
														if (
															event.target.value.replace(/\D/g, "") &&
															next === undefined
														) {
															return;
														}
														updateDraft("slNoTo", next);
													}}
													className="tabular-nums"
												/>
											</div>
										</div>
										{slNoError ? (
											<p className="text-sm text-destructive">{slNoError}</p>
										) : null}
									</Field>
									<Field>
										<FieldLabel htmlFor="filter-name">Name</FieldLabel>
										<Input
											id="filter-name"
											placeholder="Partial match"
											value={draft.name ?? ""}
											onChange={(event) =>
												updateDraft("name", event.target.value || undefined)
											}
										/>
									</Field>
									<Field>
										<FieldLabel htmlFor="filter-fatherName">
											Father's Name
										</FieldLabel>
										<Input
											id="filter-fatherName"
											placeholder="Partial match"
											value={draft.fatherName ?? ""}
											onChange={(event) =>
												updateDraft(
													"fatherName",
													event.target.value || undefined,
												)
											}
										/>
									</Field>
									<Field>
										<FieldLabel htmlFor="filter-creditMin">
											Credit min
										</FieldLabel>
										<Input
											id="filter-creditMin"
											type="number"
											min="0"
											placeholder="Min"
											value={draft.creditMin ?? ""}
											onChange={(event) =>
												updateDraft(
													"creditMin",
													event.target.value
														? Number(event.target.value)
														: undefined,
												)
											}
										/>
									</Field>
									<Field>
										<FieldLabel htmlFor="filter-creditMax">
											Credit max
										</FieldLabel>
										<Input
											id="filter-creditMax"
											type="number"
											min="0"
											placeholder="Max"
											value={draft.creditMax ?? ""}
											onChange={(event) =>
												updateDraft(
													"creditMax",
													event.target.value
														? Number(event.target.value)
														: undefined,
												)
											}
										/>
									</Field>
									<Field>
										<FieldLabel htmlFor="filter-phoneNo">Phone no</FieldLabel>
										<Input
											id="filter-phoneNo"
											placeholder="Partial or exact"
											value={draft.phoneNo ?? ""}
											onChange={(event) =>
												updateDraft("phoneNo", event.target.value || undefined)
											}
										/>
									</Field>
									<Field>
										<FieldLabel htmlFor="filter-percentageMin">
											Percentage min
										</FieldLabel>
										<Input
											id="filter-percentageMin"
											type="number"
											min="0"
											step="0.01"
											placeholder="Min"
											value={draft.percentageMin ?? ""}
											onChange={(event) =>
												updateDraft(
													"percentageMin",
													event.target.value
														? Number(event.target.value)
														: undefined,
												)
											}
										/>
									</Field>
									<Field>
										<FieldLabel htmlFor="filter-percentageMax">
											Percentage max
										</FieldLabel>
										<Input
											id="filter-percentageMax"
											type="number"
											min="0"
											step="0.01"
											placeholder="Max"
											value={draft.percentageMax ?? ""}
											onChange={(event) =>
												updateDraft(
													"percentageMax",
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
											value={draft.date ?? ""}
											onChange={(event) =>
												updateDraft("date", event.target.value || undefined)
											}
										/>
									</Field>
									<Field className="sm:col-span-2">
										<FilterCountTip text={countTip}>
											<FieldLabel id="filter-date-range-label">
												Date range
											</FieldLabel>
										</FilterCountTip>
										<div className="flex items-end gap-2">
											<div className="min-w-0 flex-1">
												<FieldLabel
													htmlFor="filter-from"
													className="mb-1.5 text-xs text-muted-foreground"
												>
													Date from
												</FieldLabel>
												<Input
													id="filter-from"
													type="date"
													value={draft.from ?? ""}
													onChange={(event) =>
														updateDraft("from", event.target.value || undefined)
													}
												/>
											</div>
											<span className="pb-2 text-sm text-muted-foreground">
												to
											</span>
											<div className="min-w-0 flex-1">
												<FieldLabel
													htmlFor="filter-to"
													className="mb-1.5 text-xs text-muted-foreground"
												>
													Date to
												</FieldLabel>
												<Input
													id="filter-to"
													type="date"
													value={draft.to ?? ""}
													onChange={(event) =>
														updateDraft("to", event.target.value || undefined)
													}
												/>
											</div>
										</div>
									</Field>
								</FieldGroup>
							</CardContent>
						</Card>
					</CollapsibleContent>
				</Collapsible>
			</div>
		</TooltipProvider>
	);
}
