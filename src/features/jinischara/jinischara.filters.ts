import { DEFAULT_PAGE_SIZE, parsePage } from "#/lib/pagination";
import type {
	JinisCharaSearch,
	JinisCharaView,
	ListJinisCharaInput,
} from "./jinischara.types";

export function activeFilterForView(view: JinisCharaView) {
	if (view === "open") return true;
	if (view === "settled") return false;
	return undefined;
}

export type JinisCharaFilterValues = Omit<JinisCharaSearch, "view" | "page">;

export const emptyJinisCharaFilters: JinisCharaFilterValues = {};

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

export function parseJinisCharaSearch(
	search: Record<string, unknown>,
): JinisCharaSearch {
	const parsed = {
		view: search.view,
		slNo: emptyToUndefined(search.slNo),
		slNoFrom: emptyToUndefined(search.slNoFrom),
		slNoTo: emptyToUndefined(search.slNoTo),
		name: emptyToUndefined(search.name),
		fatherName: emptyToUndefined(search.fatherName),
		creditMin: emptyToUndefined(search.creditMin),
		creditMax: emptyToUndefined(search.creditMax),
		percentageMin: emptyToUndefined(search.percentageMin),
		percentageMax: emptyToUndefined(search.percentageMax),
		phoneNo: emptyToUndefined(search.phoneNo),
		date: emptyToUndefined(search.date),
		from: emptyToUndefined(search.from),
		to: emptyToUndefined(search.to),
		page: search.page,
	};

	const view =
		parsed.view === "settled" || parsed.view === "all" || parsed.view === "open"
			? parsed.view
			: "open";

	return {
		view,
		slNo: asString(parsed.slNo),
		slNoFrom: parseSlNoBound(parsed.slNoFrom),
		slNoTo: parseSlNoBound(parsed.slNoTo),
		name: asString(parsed.name),
		fatherName: asString(parsed.fatherName),
		creditMin: asNumber(parsed.creditMin),
		creditMax: asNumber(parsed.creditMax),
		percentageMin: asNumber(parsed.percentageMin),
		percentageMax: asNumber(parsed.percentageMax),
		phoneNo: asString(parsed.phoneNo),
		date: asString(parsed.date),
		from: asString(parsed.from),
		to: asString(parsed.to),
		page: parsePage(parsed.page),
	};
}

export function filtersFromSearch(
	search: JinisCharaSearch,
): JinisCharaFilterValues {
	const { view: _view, page: _page, ...filters } = search;
	return compactFilters(filters);
}

export function compactFilters(
	filters: JinisCharaFilterValues,
): JinisCharaFilterValues {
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
		...(filters.percentageMin !== undefined
			? { percentageMin: filters.percentageMin }
			: {}),
		...(filters.percentageMax !== undefined
			? { percentageMax: filters.percentageMax }
			: {}),
		...(filters.phoneNo ? { phoneNo: filters.phoneNo } : {}),
		...(filters.date ? { date: filters.date } : {}),
		...(filters.from ? { from: filters.from } : {}),
		...(filters.to ? { to: filters.to } : {}),
	};
}

export function countActiveFilters(filters: JinisCharaFilterValues) {
	const compact = compactFilters(filters);
	let count = 0;
	for (const key of Object.keys(compact) as (keyof JinisCharaFilterValues)[]) {
		if (key === "slNoFrom" || key === "slNoTo") continue;
		count += 1;
	}
	if (compact.slNoFrom !== undefined || compact.slNoTo !== undefined)
		count += 1;
	return count;
}

export function toListJinisCharaInput(
	view: JinisCharaView,
	filters: JinisCharaFilterValues,
	page = 1,
): ListJinisCharaInput {
	const active = activeFilterForView(view);
	const compact = compactFilters(filters);
	return {
		...(active === undefined ? {} : { active }),
		...compact,
		page,
		pageSize: DEFAULT_PAGE_SIZE,
	};
}

export type JinisCharaFilterChip = {
	key: keyof JinisCharaFilterValues | "slNoRange";
	label: string;
};

export function jinisCharaFilterChips(
	filters: JinisCharaFilterValues,
): JinisCharaFilterChip[] {
	const compact = compactFilters(filters);
	const chips: JinisCharaFilterChip[] = [];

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
	if (compact.percentageMin !== undefined) {
		chips.push({
			key: "percentageMin",
			label: `Percentage min: ${compact.percentageMin}`,
		});
	}
	if (compact.percentageMax !== undefined) {
		chips.push({
			key: "percentageMax",
			label: `Percentage max: ${compact.percentageMax}`,
		});
	}
	if (compact.phoneNo) {
		chips.push({ key: "phoneNo", label: `Phone: ${compact.phoneNo}` });
	}
	if (compact.date) chips.push({ key: "date", label: `Date: ${compact.date}` });
	if (compact.from)
		chips.push({ key: "from", label: `Date from: ${compact.from}` });
	if (compact.to) chips.push({ key: "to", label: `Date to: ${compact.to}` });

	return chips;
}

export function removeFilter(
	filters: JinisCharaFilterValues,
	key: keyof JinisCharaFilterValues | "slNoRange",
): JinisCharaFilterValues {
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
