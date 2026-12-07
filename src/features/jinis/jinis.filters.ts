import { DEFAULT_PAGE_SIZE, parsePage } from "#/lib/pagination";
import type {
	JinisSearch,
	JinisSlNoSort,
	JinisType,
	JinisView,
	ListJinisInput,
} from "./jinis.types";

export function activeFilterForView(view: JinisView) {
	if (view === "open") return true;
	if (view === "settled") return false;
	return undefined;
}

export type JinisFilterValues = Omit<JinisSearch, "view" | "page" | "slNoSort">;

export const emptyJinisFilters: JinisFilterValues = {};

const SL_NO_INT_MAX = 2_147_483_647;

/** Digits-only serial bound. Drops blanks, negatives, decimals, and values that cannot be stored. */
export function parseSlNoBound(value: unknown) {
	if (typeof value === "number") {
		if (!Number.isInteger(value) || value < 0 || value > SL_NO_INT_MAX) {
			return undefined;
		}
		return value;
	}
	if (typeof value !== "string") return undefined;
	const trimmed = value.trim();
	if (!/^\d+$/.test(trimmed)) return undefined;
	const parsed = Number(trimmed);
	if (!Number.isInteger(parsed) || parsed > SL_NO_INT_MAX) return undefined;
	return parsed;
}

export function slNoRangeError(from?: number, to?: number) {
	if (from !== undefined && to !== undefined && from > to) {
		return "From must be less than or equal to To";
	}
	return null;
}

export function slNoRangeApplies(from?: number, to?: number) {
	if (from === undefined && to === undefined) return false;
	return slNoRangeError(from, to) === null;
}

export function slNoRangeLabel(from?: number, to?: number) {
	if (from !== undefined && to !== undefined) return `Sl no: ${from} – ${to}`;
	if (from !== undefined) return `Sl no: from ${from}`;
	return `Sl no: up to ${to}`;
}

export function parseJinisSearch(search: Record<string, unknown>): JinisSearch {
	const parsed = {
		view: search.view,
		slNo: emptyToUndefined(search.slNo),
		slNoFrom: emptyToUndefined(search.slNoFrom),
		slNoTo: emptyToUndefined(search.slNoTo),
		name: emptyToUndefined(search.name),
		fatherName: emptyToUndefined(search.fatherName),
		creditMin: emptyToUndefined(search.creditMin),
		creditMax: emptyToUndefined(search.creditMax),
		phoneNo: emptyToUndefined(search.phoneNo),
		type: emptyToUndefined(search.type),
		date: emptyToUndefined(search.date),
		from: emptyToUndefined(search.from),
		to: emptyToUndefined(search.to),
		page: search.page,
		slNoSort: search.slNoSort,
	};

	const view =
		parsed.view === "settled" || parsed.view === "all" || parsed.view === "open"
			? parsed.view
			: "open";

	const type =
		parsed.type === "GOLD" ||
		parsed.type === "SILVER" ||
		parsed.type === "BOTH" ||
		parsed.type === "UNKNOWN"
			? parsed.type
			: undefined;

	return {
		view,
		slNo: asString(parsed.slNo),
		slNoFrom: parseSlNoBound(parsed.slNoFrom),
		slNoTo: parseSlNoBound(parsed.slNoTo),
		name: asString(parsed.name),
		fatherName: asString(parsed.fatherName),
		creditMin: asNumber(parsed.creditMin),
		creditMax: asNumber(parsed.creditMax),
		phoneNo: asString(parsed.phoneNo),
		type,
		date: asString(parsed.date),
		from: asString(parsed.from),
		to: asString(parsed.to),
		slNoSort: parsed.slNoSort === "asc" ? "asc" : "desc",
		page: parsePage(parsed.page),
	};
}

export function filtersFromSearch(search: JinisSearch): JinisFilterValues {
	const { view: _view, page: _page, slNoSort: _slNoSort, ...filters } = search;
	return compactFilters(filters);
}

export function compactFilters(filters: JinisFilterValues): JinisFilterValues {
	return {
		...(filters.slNo ? { slNo: filters.slNo } : {}),
		...(filters.slNoFrom !== undefined ? { slNoFrom: filters.slNoFrom } : {}),
		...(filters.slNoTo !== undefined ? { slNoTo: filters.slNoTo } : {}),
		...(filters.name ? { name: filters.name } : {}),
		...(filters.fatherName ? { fatherName: filters.fatherName } : {}),
		...(filters.creditMin !== undefined
			? { creditMin: filters.creditMin }
			: {}),
		...(filters.creditMax !== undefined
			? { creditMax: filters.creditMax }
			: {}),
		...(filters.phoneNo ? { phoneNo: filters.phoneNo } : {}),
		...(filters.type ? { type: filters.type } : {}),
		...(filters.date ? { date: filters.date } : {}),
		...(filters.from ? { from: filters.from } : {}),
		...(filters.to ? { to: filters.to } : {}),
	};
}

export function countActiveFilters(filters: JinisFilterValues) {
	const compact = compactFilters(filters);
	let count = 0;
	for (const key of Object.keys(compact) as (keyof JinisFilterValues)[]) {
		if (key === "slNoFrom" || key === "slNoTo") continue;
		count += 1;
	}
	if (compact.slNoFrom !== undefined || compact.slNoTo !== undefined)
		count += 1;
	return count;
}

export function toListJinisInput(
	view: JinisView,
	filters: JinisFilterValues,
	page = 1,
	slNoSort: JinisSlNoSort = "desc",
): ListJinisInput {
	const active = activeFilterForView(view);
	const compact = compactFilters(filters);
	return {
		...(active === undefined ? {} : { active }),
		...compact,
		slNoSort,
		page,
		pageSize: DEFAULT_PAGE_SIZE,
	};
}

export function buildJinisSearch(
	view: JinisView,
	filters: JinisFilterValues,
	options: { page?: number; slNoSort?: JinisSlNoSort } = {},
): JinisSearch {
	return {
		view,
		page: options.page ?? 1,
		slNoSort: options.slNoSort ?? "desc",
		...compactFilters(filters),
	};
}

export type JinisFilterChip = {
	key: keyof JinisFilterValues | "slNoRange";
	label: string;
};

export function jinisFilterChips(
	filters: JinisFilterValues,
): JinisFilterChip[] {
	const compact = compactFilters(filters);
	const chips: JinisFilterChip[] = [];

	if (compact.slNo)
		chips.push({ key: "slNo", label: `Sl no: ${compact.slNo}` });
	if (slNoRangeApplies(compact.slNoFrom, compact.slNoTo)) {
		chips.push({
			key: "slNoRange",
			label: slNoRangeLabel(compact.slNoFrom, compact.slNoTo),
		});
	}
	if (compact.name) chips.push({ key: "name", label: `Name: ${compact.name}` });
	if (compact.fatherName) {
		chips.push({ key: "fatherName", label: `Father: ${compact.fatherName}` });
	}
	if (compact.creditMin !== undefined) {
		chips.push({ key: "creditMin", label: `Credit min: ${compact.creditMin}` });
	}
	if (compact.creditMax !== undefined) {
		chips.push({ key: "creditMax", label: `Credit max: ${compact.creditMax}` });
	}
	if (compact.phoneNo) {
		chips.push({ key: "phoneNo", label: `Phone: ${compact.phoneNo}` });
	}
	if (compact.type) chips.push({ key: "type", label: `Type: ${compact.type}` });
	if (compact.date) chips.push({ key: "date", label: `Date: ${compact.date}` });
	if (compact.from)
		chips.push({ key: "from", label: `Date from: ${compact.from}` });
	if (compact.to) chips.push({ key: "to", label: `Date to: ${compact.to}` });

	return chips;
}

export function removeFilter(
	filters: JinisFilterValues,
	key: keyof JinisFilterValues | "slNoRange",
): JinisFilterValues {
	const next = { ...filters };
	if (key === "slNoRange") {
		delete next.slNoFrom;
		delete next.slNoTo;
	} else {
		delete next[key];
	}
	return compactFilters(next);
}

function emptyToUndefined(value: unknown) {
	if (value === "" || value === null || value === undefined) return undefined;
	return value;
}

function asString(value: unknown) {
	if (typeof value !== "string") return undefined;
	const trimmed = value.trim();
	return trimmed ? trimmed : undefined;
}

function asNumber(value: unknown) {
	if (typeof value === "number" && Number.isFinite(value)) return value;
	if (typeof value === "string" && value.trim()) {
		const parsed = Number(value);
		return Number.isFinite(parsed) ? parsed : undefined;
	}
	return undefined;
}

export function isJinisType(value: string): value is JinisType {
	return (
		value === "GOLD" ||
		value === "SILVER" ||
		value === "BOTH" ||
		value === "UNKNOWN"
	);
}
