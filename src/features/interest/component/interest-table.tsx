import { PencilIcon, Trash2Icon } from "lucide-react";
import type { InterestRecord } from "#/features/interest/interest.types";
import { interestLinkLabel } from "#/features/interest/interest.utils";
import { formatJinisCredit } from "#/features/jinis/jinis.utils";
import { formatCalendarDate } from "#/lib/calendar-date";
import {
	DataTableFrame,
	numericCellClass,
	stickyActionClass,
} from "@/components/data-table-frame";
import { IconAction } from "@/components/icon-action";
import { Button } from "@/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyTitle,
} from "@/components/ui/empty";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";

type InterestTableProps = {
	records: InterestRecord[];
	onCreate: () => void;
	onEdit: (record: InterestRecord) => void;
	onDelete: (record: InterestRecord) => void;
	filtered?: boolean;
};

export function InterestTable({
	records,
	onCreate,
	onEdit,
	onDelete,
	filtered = false,
}: InterestTableProps) {
	if (records.length === 0) {
		return (
			<Empty className="rounded-xl border border-dashed border-border bg-card">
				<EmptyHeader>
					<EmptyTitle>
						{filtered ? "No matching records" : "No Interest yet"}
					</EmptyTitle>
					<EmptyDescription>
						{filtered
							? "No records match these filters."
							: "Create Interest when you record a payment against Jinis, JinisChara, or a person."}
					</EmptyDescription>
				</EmptyHeader>
				{filtered ? null : (
					<EmptyContent>
						<Button type="button" onClick={onCreate}>
							Create Interest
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
						<TableHead className="text-right">Amount</TableHead>
						<TableHead>Linked to</TableHead>
						<TableHead>Remarks</TableHead>
						<TableHead>Date</TableHead>
						<TableHead className={stickyActionClass}>Actions</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{records.map((record) => (
						<TableRow key={record.id}>
							<TableCell className={`${numericCellClass} font-medium`}>
								{formatJinisCredit(record.amount)}
							</TableCell>
							<TableCell>
								<div className="flex min-w-36 flex-col">
									<span className="font-medium">
										{interestLinkLabel(record)}
									</span>
									{record.jinis || record.jinisChara ? (
										<span className="text-xs text-muted-foreground">
											{record.jinis ? "Jinis" : "JinisChara"}
										</span>
									) : null}
								</div>
							</TableCell>
							<TableCell className="max-w-64 truncate">
								{record.remarks ? (
									record.remarks
								) : (
									<span className="text-muted-foreground">—</span>
								)}
							</TableCell>
							<TableCell className="tabular-nums">
								{formatCalendarDate(record.date)}
							</TableCell>
							<TableCell className={stickyActionClass}>
								<div className="flex items-center justify-end gap-1">
									<IconAction
										label="Edit interest"
										onClick={() => onEdit(record)}
									>
										<PencilIcon />
									</IconAction>
									<IconAction
										label="Delete interest"
										variant="destructive"
										onClick={() => onDelete(record)}
									>
										<Trash2Icon />
									</IconAction>
								</div>
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
		</DataTableFrame>
	);
}
