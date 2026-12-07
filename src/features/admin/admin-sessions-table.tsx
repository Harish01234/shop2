import { format } from "date-fns";
import { BanIcon } from "lucide-react";
import {
	DataTableFrame,
	stickyActionClass,
} from "@/components/data-table-frame";
import { IconAction } from "@/components/icon-action";
import { Badge } from "@/components/ui/badge";
import {
	Empty,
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
import type { AdminSessionRecord } from "./admin.types";

function deviceLabel(userAgent: string | null) {
	if (!userAgent) return "Unknown device";
	if (/mobile/i.test(userAgent)) return "Mobile";
	if (/edg/i.test(userAgent)) return "Edge";
	if (/chrome/i.test(userAgent)) return "Chrome";
	if (/firefox/i.test(userAgent)) return "Firefox";
	if (/safari/i.test(userAgent)) return "Safari";
	return "Desktop";
}

type AdminSessionsTableProps = {
	records: AdminSessionRecord[];
	onRevoke: (record: AdminSessionRecord) => void;
	revokingId?: string | null;
};

export function AdminSessionsTable({
	records,
	onRevoke,
	revokingId,
}: AdminSessionsTableProps) {
	if (records.length === 0) {
		return (
			<Empty className="rounded-xl border border-dashed border-border bg-card">
				<EmptyHeader>
					<EmptyTitle>No sessions</EmptyTitle>
					<EmptyDescription>
						Login sessions will show up here after people sign in.
					</EmptyDescription>
				</EmptyHeader>
			</Empty>
		);
	}

	return (
		<DataTableFrame>
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>User</TableHead>
						<TableHead>Device / IP</TableHead>
						<TableHead>Login</TableHead>
						<TableHead>Last active</TableHead>
						<TableHead>Status</TableHead>
						<TableHead className={stickyActionClass}>Actions</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{records.map((record) => (
						<TableRow key={record.id}>
							<TableCell>
								<div className="flex flex-col">
									<span className="font-medium">{record.userName}</span>
									<span className="text-xs text-muted-foreground">
										{record.userEmail}
									</span>
								</div>
							</TableCell>
							<TableCell>
								<div className="flex flex-col">
									<span>{deviceLabel(record.userAgent)}</span>
									<span className="text-xs text-muted-foreground">
										{record.ipAddress ?? "—"}
									</span>
								</div>
							</TableCell>
							<TableCell>
								{format(new Date(record.createdAt), "dd MMM yyyy HH:mm")}
							</TableCell>
							<TableCell>
								{format(new Date(record.updatedAt), "dd MMM yyyy HH:mm")}
							</TableCell>
							<TableCell>
								<div className="flex flex-wrap items-center gap-1">
									<Badge variant={record.active ? "default" : "secondary"}>
										{record.active ? "Active" : "Expired"}
									</Badge>
									{record.current ? <Badge variant="outline">You</Badge> : null}
								</div>
							</TableCell>
							<TableCell className={stickyActionClass}>
								<div className="flex items-center justify-end">
									<IconAction
										label={`End session for ${record.userName}`}
										variant="destructive"
										disabled={revokingId === record.id || !record.active}
										onClick={() => onRevoke(record)}
									>
										<BanIcon />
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
