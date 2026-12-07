import { CalendarIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import {
	parseDayValue,
	toDayValue,
} from "#/features/calculator/calculator.utils";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";

const CALENDAR_START = new Date(1980, 0);
const CALENDAR_END = new Date(new Date().getFullYear() + 15, 11);
const DMY = /^(\d{1,2})-(\d{1,2})-(\d{4})$/;
const YMD = /^(\d{4})-(\d{2})-(\d{2})$/;

type FriendlyDatePickerProps = {
	id: string;
	value: string;
	onChange: (next: string) => void;
	required?: boolean;
};

function toIsoDate(text: string) {
	const trimmed = text.trim();
	const dmy = DMY.exec(trimmed);
	const ymd = YMD.exec(trimmed);
	if (!dmy && !ymd) return null;

	const year = Number(dmy ? dmy[3] : ymd?.[1]);
	const month = Number(dmy ? dmy[2] : ymd?.[2]);
	const day = Number(dmy ? dmy[1] : ymd?.[3]);
	const date = new Date(Date.UTC(year, month - 1, day));
	if (
		date.getUTCFullYear() !== year ||
		date.getUTCMonth() !== month - 1 ||
		date.getUTCDate() !== day
	) {
		return null;
	}

	return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function toDisplayDate(iso: string) {
	const match = YMD.exec(iso);
	if (!match) return "";
	return `${match[3]}-${match[2]}-${match[1]}`;
}

export function FriendlyDatePicker({
	id,
	value,
	onChange,
	required,
}: FriendlyDatePickerProps) {
	const [open, setOpen] = useState(false);
	const [text, setText] = useState(() => toDisplayDate(value));
	const ignoreValueSync = useRef(false);
	const selected = parseDayValue(value) ?? undefined;

	useEffect(() => {
		if (ignoreValueSync.current) {
			ignoreValueSync.current = false;
			return;
		}
		setText(toDisplayDate(value));
	}, [value]);

	function commit(nextText: string) {
		const iso = toIsoDate(nextText);
		if (iso) {
			setText(toDisplayDate(iso));
			if (iso !== value) onChange(iso);
			return;
		}
		if (nextText.trim() === "") {
			if (value !== "") onChange("");
			return;
		}
		ignoreValueSync.current = true;
		if (value !== "") onChange("");
	}

	function handleSelect(date: Date | undefined) {
		if (!date) return;
		onChange(toDayValue(date));
		setOpen(false);
	}

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<div className="relative">
				<Input
					id={id}
					type="text"
					inputMode="numeric"
					autoComplete="off"
					placeholder="dd-mm-yyyy"
					required={required}
					value={text}
					onChange={(event) => {
						const nextText = event.target.value;
						setText(nextText);
						const iso = toIsoDate(nextText);
						if (iso && iso !== value) onChange(iso);
						if (nextText.trim() === "" && value !== "") onChange("");
					}}
					onBlur={() => commit(text)}
					className="h-9 pr-9 tabular-nums"
				/>
				<PopoverTrigger
					type="button"
					aria-label="Open calendar"
					onMouseDown={(event) => event.preventDefault()}
					className="absolute top-1/2 right-1 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
				>
					<CalendarIcon className="size-4" />
				</PopoverTrigger>
			</div>
			<PopoverContent align="end" className="w-auto p-2">
				<Calendar
					mode="single"
					selected={selected}
					onSelect={handleSelect}
					defaultMonth={selected}
					captionLayout="dropdown"
					startMonth={CALENDAR_START}
					endMonth={CALENDAR_END}
				/>
			</PopoverContent>
		</Popover>
	);
}
