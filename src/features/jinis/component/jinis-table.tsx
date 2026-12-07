import {
	ArrowDownIcon,
	ArrowUpIcon,
	PencilIcon,
	Trash2Icon,
} from "lucide-react";
import type { JinisRecord, JinisSlNoSort } from "#/features/jinis/jinis.types";
import {
	formatJinisCredit,
	formatJinisWeight,
} from "#/features/jinis/jinis.utils";
import { formatCalendarDate } from "#/lib/calendar-date";
import {
	DataTableFrame,
	numericCellClass,
	stickyActionClass,
} from "@/components/data-table-frame";
import { IconAction } from "@/components/icon-action";
import {
	MetalTypeBadge,
	RecordStatusBadge,
} from "@/components/record-status-badge";
import { Button } from "@/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyTitle,
} from "@/components/ui/empty";
import { Switch } from "@/components/ui/switch";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

type JinisTableProps = {
	records: JinisRecord[];
	slNoSort: JinisSlNoSort;
	onSlNoSortToggle: () => void;
	onCreate: () => void;
	onEdit: (record: JinisRecord) => void;
	onDelete: (record: JinisRecord) => void;
	onToggleActive: (record: JinisRecord, active: boolean) => void;
	togglingId?: string | null;
	filtered?: boolean;
};

export function JinisTable({
	records,
	slNoSort,
	onSlNoSortToggle,
	onCreate,
	onEdit,
	onDelete,
	onToggleActive,
	togglingId,
	filtered = false,
}: JinisTableProps) {
	if (records.length === 0) {
		return (
			<Empty className="rounded-xl border border-dashed border-border bg-card">
				<EmptyHeader>
					<EmptyTitle>
						{filtered ? "No matching records" : "No Jinis yet"}
					</EmptyTitle>
					<EmptyDescription>
						{filtered
							? "No records match these filters."
							: "Create Jinis when you take gold or silver and give a loan."}
					</EmptyDescription>
				</EmptyHeader>
				{filtered ? null : (
					<EmptyContent>
						<Button type="button" onClick={onCreate}>
							Create Jinis
						</Button>
					</EmptyContent>
				)}
			</Empty>
		);
	}

	return (
		<DataTableFrame>
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead className="w-22">
							<Button
								type="button"
								variant="ghost"
								size="sm"
								className="-ml-2 h-7 gap-1 px-2 text-xs font-medium text-muted-foreground"
								onClick={onSlNoSortToggle}
								aria-label={
									slNoSort === "desc"
										? "Sort by serial number ascending"
										: "Sort by serial number descending"
								}
							>
								No
								{slNoSort === "desc" ? (
									<ArrowDownIcon className="size-3.5" aria-hidden="true" />
								) : (
									<ArrowUpIcon className="size-3.5" aria-hidden="true" />
								)}
							</Button>
						</TableHead>
						<TableHead>Name</TableHead>
						<TableHead className="w-25">Type</TableHead>
						<TableHead className="text-right">Loan</TableHead>
						<TableHead className="text-right">Gold</TableHead>
						<TableHead className="text-right">Silver</TableHead>
						<TableHead>Address</TableHead>
						<TableHead className="w-28">Date</TableHead>
						<TableHead className="w-24">Status</TableHead>
						<TableHead className={cn(stickyActionClass, "w-33")}>
							Actions
						</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{records.map((record) => (
						<TableRow key={record.id}>
							<TableCell className="font-medium tabular-nums">
								{record.slNo}
							</TableCell>
							<TableCell>
								<div className="flex min-w-36 flex-col">
									<span className="font-medium">{record.name}</span>
									<span className="text-xs text-muted-foreground">
										{record.phoneNo}
									</span>
								</div>
							</TableCell>
							<TableCell>
								<MetalTypeBadge type={record.type} />
							</TableCell>
							<TableCell className={cn(numericCellClass, "font-medium")}>
								{formatJinisCredit(record.credit)}
							</TableCell>
							<TableCell className={numericCellClass}>
								{formatJinisWeight(record.goldWeight) ?? "—"}
							</TableCell>
							<TableCell className={numericCellClass}>
								{formatJinisWeight(record.silverWeight) ?? "—"}
							</TableCell>
							<TableCell
								className="max-w-48 truncate"
								title={record.address ?? undefined}
							>
								{record.address || "—"}
							</TableCell>
							<TableCell className="tabular-nums">
								{formatCalendarDate(record.date)}
							</TableCell>
							<TableCell>
								<RecordStatusBadge active={record.active} />
							</TableCell>
							<TableCell className={stickyActionClass}>
								<div className="flex items-center justify-end gap-1">
									<IconAction
										label={`Edit ${record.name}`}
										onClick={() => onEdit(record)}
									>
										<PencilIcon />
									</IconAction>
									<IconAction
										label={`Delete ${record.name}`}
										variant="destructive"
										onClick={() => onDelete(record)}
									>
										<Trash2Icon />
									</IconAction>
									<Switch
										checked={record.active}
										disabled={togglingId === record.id}
										aria-label={`Toggle ${record.name} active status`}
										onCheckedChange={(active) => onToggleActive(record, active)}
									/>
								</div>
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
		</DataTableFrame>
	);
}
