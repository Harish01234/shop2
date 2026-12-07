import { PencilIcon, Trash2Icon } from "lucide-react";
import { formatJinisCredit } from "#/features/jinis/jinis.utils";

import type { JinisCharaRecord } from "#/features/jinischara/jinischara.types";
import { formatCalendarDate } from "#/lib/calendar-date";
import {
	DataTableFrame,
	numericCellClass,
	stickyActionClass,
} from "@/components/data-table-frame";
import { IconAction } from "@/components/icon-action";
import { RecordStatusBadge } from "@/components/record-status-badge";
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

type JinisCharaTableProps = {
	records: JinisCharaRecord[];
	onCreate: () => void;
	onEdit: (record: JinisCharaRecord) => void;
	onDelete: (record: JinisCharaRecord) => void;
	onToggleActive: (record: JinisCharaRecord, active: boolean) => void;
	togglingId?: string | null;
	filtered?: boolean;
};

export function JinisCharaTable({
	records,
	onCreate,
	onEdit,
	onDelete,
	onToggleActive,
	togglingId,
	filtered = false,
}: JinisCharaTableProps) {
	if (records.length === 0) {
		return (
			<Empty className="rounded-xl border border-dashed border-border bg-card">
				<EmptyHeader>
					<EmptyTitle>
						{filtered ? "No matching records" : "No JinisChara yet"}
					</EmptyTitle>
					<EmptyDescription>
						{filtered
							? "No records match these filters."
							: "Create JinisChara when you record a percentage loan."}
					</EmptyDescription>
				</EmptyHeader>
				{filtered ? null : (
					<EmptyContent>
						<Button type="button" onClick={onCreate}>
							Create JinisChara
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
						<TableHead>No</TableHead>
						<TableHead>Name</TableHead>
						<TableHead className="text-right">Percentage</TableHead>
						<TableHead className="text-right">Loan</TableHead>
						<TableHead>Date</TableHead>
						<TableHead>Status</TableHead>
						<TableHead className={stickyActionClass}>Actions</TableHead>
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
							<TableCell className={numericCellClass}>
								{record.percentage.toFixed(2)}%
							</TableCell>
							<TableCell className={`${numericCellClass} font-medium`}>
								{formatJinisCredit(record.credit)}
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
