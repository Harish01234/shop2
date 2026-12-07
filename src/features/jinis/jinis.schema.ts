import { z } from "zod";
import {
	calendarDateField,
	optionalCalendarDateField,
	requiredPositiveInt,
	requiredText,
} from "#/lib/form-schema";
import { listPaginationSchema } from "#/lib/pagination";

export const jinisTypeSchema = z.enum(["GOLD", "SILVER", "BOTH", "UNKNOWN"]);

const optionalDetails = z.preprocess((value) => {
	if (value === undefined) return undefined;
	if (value === null) return null;
	if (typeof value !== "string") return value;
	const trimmed = value.trim();
	return trimmed ? trimmed : null;
}, z.string().nullable().optional());

/** Grams as a decimal string. Blank becomes null. No Number() conversion. */
export const optionalWeightSchema = z.preprocess(
	(value) => {
		if (value === undefined) return undefined;
		if (value === null) return null;
		if (typeof value !== "string") return value;
		const trimmed = value.trim();
		return trimmed ? trimmed : null;
	},
	z
		.string()
		.regex(/^\d+(\.\d{1,3})?$/, "Enter a weight with up to 3 decimal places")
		.nullable()
		.optional(),
);

const jinisMetalFields = {
	address: optionalDetails,
	goldDetails: optionalDetails,
	silverDetails: optionalDetails,
	goldWeight: optionalWeightSchema,
	silverWeight: optionalWeightSchema,
};

export const createJinisSchema = z.object({
	slNo: requiredPositiveInt(
		"Enter serial no",
		"Serial no must be a whole number greater than 0",
	),
	name: requiredText("Enter a name"),
	fatherName: requiredText("Enter father name"),
	phoneNo: requiredText("Enter phone number"),
	credit: requiredPositiveInt(
		"Enter credit",
		"Credit must be a whole number greater than 0",
	),
	type: jinisTypeSchema,
	date: calendarDateField,
	active: z.boolean().default(true),
	...jinisMetalFields,
});

export const updateJinisSchema = z.object({
	id: z.string().min(1),
	slNo: requiredPositiveInt(
		"Enter serial no",
		"Serial no must be a whole number greater than 0",
	).optional(),
	name: requiredText("Enter a name").optional(),
	fatherName: requiredText("Enter father name").optional(),
	phoneNo: requiredText("Enter phone number").optional(),
	credit: requiredPositiveInt(
		"Enter credit",
		"Credit must be a whole number greater than 0",
	).optional(),
	type: jinisTypeSchema.optional(),
	date: optionalCalendarDateField,
	active: z.boolean().optional(),
	settledAt: z.coerce.date().nullable().optional(),
	address: optionalDetails,
	goldDetails: optionalDetails,
	silverDetails: optionalDetails,
	goldWeight: optionalWeightSchema,
	silverWeight: optionalWeightSchema,
});

export const jinisIdSchema = z.object({
	id: z.string().min(1),
});

export const jinisViewSchema = z.enum(["open", "settled", "all"]);

export const jinisSlNoSortSchema = z.enum(["asc", "desc"]);

export const listJinisSchema = z.object({
	active: z.boolean().optional(),
	slNo: z.string().trim().optional(),
	slNoFrom: z.number().int().nonnegative().optional(),
	slNoTo: z.number().int().nonnegative().optional(),
	name: z.string().trim().optional(),
	fatherName: z.string().trim().optional(),
	creditMin: z.number().int().nonnegative().optional(),
	creditMax: z.number().int().nonnegative().optional(),
	phoneNo: z.string().trim().optional(),
	type: jinisTypeSchema.optional(),
	date: z.string().trim().optional(),
	from: z.string().trim().optional(),
	to: z.string().trim().optional(),
	slNoSort: jinisSlNoSortSchema.optional().default("desc"),
	...listPaginationSchema.shape,
});

export const jinisSearchSchema = z.object({
	view: jinisViewSchema.default("open"),
	slNo: z.string().trim().optional(),
	slNoFrom: z.coerce.number().int().nonnegative().optional(),
	slNoTo: z.coerce.number().int().nonnegative().optional(),
	name: z.string().trim().optional(),
	fatherName: z.string().trim().optional(),
	creditMin: z.coerce.number().int().nonnegative().optional(),
	creditMax: z.coerce.number().int().nonnegative().optional(),
	phoneNo: z.string().trim().optional(),
	type: jinisTypeSchema.optional(),
	date: z.string().trim().optional(),
	from: z.string().trim().optional(),
	to: z.string().trim().optional(),
	slNoSort: jinisSlNoSortSchema.optional(),
	page: z.coerce.number().int().positive().optional(),
});

export const settleJinisSchema = z.object({
	id: z.string().min(1),
	settledAt: z.coerce.date().optional(),
});
