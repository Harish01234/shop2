import {
	ChartColumnIcon,
	CoinsIcon,
	InfoIcon,
	PercentIcon,
	WalletIcon,
} from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";

import {
	COMPOUNDING_MONTH_OPTIONS,
	type CompoundingMonths,
	type CreditInterestResult,
	calculateCreditInterest,
	defaultInterestRateForCredit,
	formatCalculatorMoney,
	formatElapsedDuration,
	INTEREST_RATE_OPTIONS,
	type InterestRateOption,
	todayDayValue,
} from "#/features/calculator/calculator.utils";
import { FriendlyDatePicker } from "#/features/calculator/component/friendly-date-picker";
import {
	JinisSlNoCombobox,
	mergeJinisSlNoOption,
} from "#/features/jinis/component/jinis-sl-no-combobox";
import { useJinisCalculatorLookup } from "#/features/jinis/jinis.hooks";
import type { JinisCalculatorLookupOption } from "#/features/jinis/jinis.types";
import { toDateInput } from "#/lib/calendar-date";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	Field,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "@/components/ui/field";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupInput,
	InputGroupText,
} from "@/components/ui/input-group";
import {
	NativeSelect,
	NativeSelectOption,
} from "@/components/ui/native-select";

const SETTLED_JINIS_MESSAGE =
	"This Jinis is already settled — interest is not applicable.";

function sanitizeCredit(value: string) {
	const cleaned = value.replace(/,/g, "").replace(/[^\d.]/g, "");
	const [whole, ...rest] = cleaned.split(".");
	if (rest.length === 0) return whole ?? "";
	return `${whole}.${rest.join("")}`;
}

function formatCreditDisplay(value: string) {
	const raw = value.replace(/,/g, "").replace(/\.$/, "").trim();
	if (!/^\d+(\.\d+)?$/.test(raw)) return value;
	const [whole, fraction] = raw.split(".");
	const formattedWhole = Number(whole).toLocaleString("en-IN");
	return fraction !== undefined
		? `${formattedWhole}.${fraction}`
		: formattedWhole;
}

export function CreditInterestCalculator() {
	const [jinisQuery, setJinisQuery] = useState("");
	const [debouncedJinisQuery, setDebouncedJinisQuery] = useState("");
	const [selectedJinisId, setSelectedJinisId] = useState("");
	const [selectedJinis, setSelectedJinis] =
		useState<JinisCalculatorLookupOption | null>(null);
	const [credit, setCredit] = useState("");
	const [creditFocused, setCreditFocused] = useState(false);
	const [interestRate, setInterestRate] = useState<InterestRateOption>(2);
	const [compoundingMonths, setCompoundingMonths] =
		useState<CompoundingMonths>(12);
	const [startDate, setStartDate] = useState("");
	const [endDate, setEndDate] = useState(todayDayValue);
	const [error, setError] = useState<string | null>(null);
	const [settledMessage, setSettledMessage] = useState<string | null>(null);
	const [result, setResult] = useState<CreditInterestResult | null>(null);

	useEffect(() => {
		const timer = window.setTimeout(() => {
			setDebouncedJinisQuery(jinisQuery);
		}, 300);

		return () => window.clearTimeout(timer);
	}, [jinisQuery]);

	const shouldFetchJinisLookup =
		debouncedJinisQuery.trim().length > 0 || Boolean(selectedJinisId);
	const jinisLookupQuery = useJinisCalculatorLookup(
		shouldFetchJinisLookup,
		debouncedJinisQuery,
	);
	const jinisOptions = mergeJinisSlNoOption(
		jinisLookupQuery.data ?? [],
		selectedJinis,
	);

	function handleInputChange() {
		setError(null);
		setSettledMessage(null);
		setResult(null);
	}

	function handleJinisSelect(nextId: string) {
		setSelectedJinisId(nextId);
		handleInputChange();

		if (!nextId) {
			setSelectedJinis(null);
			return;
		}

		const jinis =
			jinisLookupQuery.data?.find((item) => item.id === nextId) ??
			(selectedJinis?.id === nextId ? selectedJinis : null);

		if (!jinis) return;

		setSelectedJinis(jinis);
		setCredit(String(jinis.credit));
		setInterestRate(defaultInterestRateForCredit(jinis.credit));
		setStartDate(toDateInput(jinis.date));
	}

	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setError(null);
		setSettledMessage(null);

		if (selectedJinis && !selectedJinis.active) {
			setResult(null);
			setSettledMessage(SETTLED_JINIS_MESSAGE);
			return;
		}

		try {
			setResult(
				calculateCreditInterest({
					credit: Number(credit),
					monthlyRatePercent: interestRate,
					compoundingMonths,
					startDate,
					endDate,
				}),
			);
		} catch (cause) {
			setResult(null);
			setError(
				cause instanceof Error
					? cause.message
					: "Could not calculate interest.",
			);
		}
	}

	const principal = Number(credit);
	const totalPayable =
		result && Number.isFinite(principal)
			? principal + result.interestEarned
			: null;

	return (
		<div className="mx-auto grid w-full items-start gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
			<Card size="sm" className="w-full shadow-none">
				<CardHeader className="gap-1">
					<CardTitle>Credit Interest Calculator</CardTitle>
				</CardHeader>
				<CardContent>
					<p className="flex items-start gap-2 text-xs text-muted-foreground">
						<InfoIcon className="mt-0.5 size-3.5 shrink-0" />
						<span>
							Extra days round up to the next full month. Credit under 5,000
							defaults to 3% monthly; 5,000 or more defaults to 2%.
						</span>
					</p>
					<form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
						<Field>
							<FieldLabel htmlFor="jinisSlNo">Jinis SL No</FieldLabel>
							<JinisSlNoCombobox
								id="jinisSlNo"
								value={selectedJinisId}
								onValueChange={handleJinisSelect}
								options={jinisOptions}
								placeholder={
									jinisLookupQuery.isLoading
										? "Loading…"
										: "Search SL no or name"
								}
								searchPlaceholder="Search SL no or name"
								emptyText={
									debouncedJinisQuery.trim()
										? "No Jinis found."
										: "Type SL no or name to search all Jinis."
								}
								disabled={jinisLookupQuery.isLoading}
								onQueryChange={setJinisQuery}
							/>
						</Field>

						<FieldGroup className="grid gap-3 sm:grid-cols-2">
							<Field>
								<FieldLabel htmlFor="credit">Credit</FieldLabel>
								<InputGroup className="h-9 bg-transparent">
									<InputGroupAddon>
										<InputGroupText>₹</InputGroupText>
									</InputGroupAddon>
									<InputGroupInput
										id="credit"
										type="text"
										inputMode="decimal"
										required
										value={creditFocused ? credit : formatCreditDisplay(credit)}
										onFocus={() => setCreditFocused(true)}
										onBlur={() => {
											setCreditFocused(false);
											setCredit((current) =>
												sanitizeCredit(current).replace(/\.$/, ""),
											);
										}}
										onChange={(event) => {
											const nextCredit = sanitizeCredit(event.target.value);
											setCredit(nextCredit);
											const amount = Number(nextCredit);
											if (nextCredit.trim() !== "" && Number.isFinite(amount)) {
												setInterestRate(defaultInterestRateForCredit(amount));
											}
											handleInputChange();
										}}
										className="h-9 tabular-nums"
									/>
								</InputGroup>
							</Field>

							<Field>
								<FieldLabel htmlFor="interestRate">Interest %</FieldLabel>
								<NativeSelect
									id="interestRate"
									className="w-full"
									value={String(interestRate)}
									onChange={(event) => {
										setInterestRate(
											Number(event.target.value) as InterestRateOption,
										);
										handleInputChange();
									}}
								>
									{INTEREST_RATE_OPTIONS.map((rate) => (
										<NativeSelectOption key={rate} value={String(rate)}>
											{rate}% monthly
										</NativeSelectOption>
									))}
								</NativeSelect>
							</Field>
						</FieldGroup>

						<div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
							<FieldLabel className="shrink-0">Compounding</FieldLabel>
							<div className="inline-flex rounded-lg bg-muted p-1">
								{COMPOUNDING_MONTH_OPTIONS.map((months) => (
									<Button
										key={months}
										type="button"
										size="sm"
										variant={compoundingMonths === months ? "outline" : "ghost"}
										className={
											compoundingMonths === months
												? "h-7 bg-background px-2.5 shadow-sm"
												: "h-7 px-2.5 text-muted-foreground"
										}
										aria-pressed={compoundingMonths === months}
										onClick={() => {
											setCompoundingMonths(months);
											handleInputChange();
										}}
									>
										{months} months
									</Button>
								))}
							</div>
						</div>

						<FieldGroup className="grid gap-3 sm:grid-cols-2">
							<Field>
								<FieldLabel htmlFor="startDate">Start Date</FieldLabel>
								<FriendlyDatePicker
									id="startDate"
									required
									value={startDate}
									onChange={(next) => {
										setStartDate(next);
										handleInputChange();
									}}
								/>
							</Field>

							<Field>
								<FieldLabel htmlFor="endDate">End Date</FieldLabel>
								<FriendlyDatePicker
									id="endDate"
									required
									value={endDate}
									onChange={(next) => {
										setEndDate(next);
										handleInputChange();
									}}
								/>
							</Field>
						</FieldGroup>

						{error ? (
							<FieldError className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2">
								{error}
							</FieldError>
						) : null}

						<Button type="submit" className="h-9 w-full">
							Calculate
						</Button>
					</form>
				</CardContent>
			</Card>

			<Card size="sm" className="w-full shadow-none">
				<CardHeader className="gap-1">
					<CardTitle className="flex items-center gap-2.5">
						<span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blue-500/15 text-blue-600 dark:text-blue-400">
							<ChartColumnIcon className="size-4" />
						</span>
						Results
					</CardTitle>
					<CardDescription>
						Interest and the total amount payable.
					</CardDescription>
				</CardHeader>
				<CardContent>
					{settledMessage ? (
						<div className="rounded-lg border border-border bg-muted/60 px-3 py-2.5 text-sm text-foreground">
							{settledMessage}
						</div>
					) : null}

					{result && totalPayable != null ? (
						<div className="flex flex-col gap-4">
							<p className="text-sm text-muted-foreground">
								{formatElapsedDuration(result.elapsed)}
								{" · "}
								Rounded up to {result.roundedUpMonths}{" "}
								{result.roundedUpMonths === 1 ? "month" : "months"}
								{" · "}
								{result.days.toLocaleString("en-IN")} days
							</p>
							<div className="flex items-center gap-4 rounded-xl border border-blue-500/35 bg-gradient-to-r from-blue-500/20 via-blue-600/10 to-transparent px-4 py-5 sm:px-5">
								<span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/20 text-blue-600 dark:text-blue-400">
									<CoinsIcon className="size-5" />
								</span>
								<div className="min-w-0">
									<p className="text-base font-medium text-blue-700 dark:text-blue-300">
										Principal
									</p>
									<p className="mt-1 text-2xl font-bold tracking-tight text-foreground tabular-nums sm:text-3xl">
										{formatCalculatorMoney(principal, 0)}
									</p>
								</div>
							</div>
							<div className="flex items-center gap-4 rounded-xl border border-emerald-500/35 bg-gradient-to-r from-emerald-500/20 via-emerald-600/10 to-transparent px-4 py-5 sm:px-5">
								<span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
									<PercentIcon className="size-5" />
								</span>
								<div className="min-w-0">
									<p className="text-base font-medium text-emerald-700 dark:text-emerald-300">
										Interest
									</p>
									<p className="mt-1 text-2xl font-bold tracking-tight text-foreground tabular-nums sm:text-3xl">
										{formatCalculatorMoney(result.interestEarned)}
									</p>
								</div>
							</div>
							<div className="flex items-center gap-3">
								<span className="h-px flex-1 bg-border" />
								<span className="shrink-0 text-sm text-muted-foreground">
									Total Payable
								</span>
								<span className="h-px flex-1 bg-border" />
							</div>
							<div className="flex items-center gap-4 rounded-xl border border-blue-500/45 bg-gradient-to-r from-blue-600/30 via-blue-500/15 to-blue-500/5 px-4 py-5 sm:px-5">
								<span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/25 text-blue-600 dark:text-blue-300">
									<WalletIcon className="size-5" />
								</span>
								<div className="min-w-0">
									<p className="text-base font-medium text-blue-700 dark:text-blue-200">
										Total Payable
									</p>
									<p className="mt-1 text-3xl font-bold tracking-tight text-blue-600 tabular-nums sm:text-4xl dark:text-blue-400">
										{formatCalculatorMoney(totalPayable)}
									</p>
								</div>
							</div>
						</div>
					) : settledMessage ? null : (
						<p className="text-sm text-muted-foreground">
							Enter the loan details and calculate to see the amount payable.
						</p>
					)}
				</CardContent>
			</Card>
		</div>
	);
}
