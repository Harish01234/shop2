import assert from "node:assert/strict";
import test from "node:test";

import {
	countActiveFilters,
	jinisFilterChips,
	parseJinisSearch,
	parseSlNoBound,
	removeFilter,
	slNoRangeApplies,
} from "./jinis.filters.ts";

test("sl no range parses inclusive bounds and drops invalid values", () => {
	const search = parseJinisSearch({
		view: "open",
		slNoFrom: "1200",
		slNoTo: "1250",
	});
	assert.equal(search.slNoFrom, 1200);
	assert.equal(search.slNoTo, 1250);
	assert.equal(parseSlNoBound("-4"), undefined);
	assert.equal(parseSlNoBound("12.5"), undefined);
	assert.equal(parseSlNoBound("abc"), undefined);
	assert.equal(slNoRangeApplies(1200, 1250), true);
	assert.equal(slNoRangeApplies(1250, 1200), false);
	assert.equal(slNoRangeApplies(1200, undefined), true);
});

test("sl no range counts as one filter and one chip that clears both sides", () => {
	const filters = { slNoFrom: 1200, slNoTo: 1250, name: "Ada" };
	assert.equal(countActiveFilters(filters), 2);
	assert.deepEqual(
		jinisFilterChips(filters).map((chip) => chip.label),
		["Sl no: 1200 – 1250", "Name: Ada"],
	);
	assert.deepEqual(removeFilter(filters, "slNoRange"), { name: "Ada" });
	assert.equal(
		jinisFilterChips({ slNoFrom: 1200 })[0]?.label,
		"Sl no: from 1200",
	);
	assert.equal(
		jinisFilterChips({ slNoTo: 1250 })[0]?.label,
		"Sl no: up to 1250",
	);
	assert.equal(jinisFilterChips({ slNoFrom: 1250, slNoTo: 1200 }).length, 0);
});
