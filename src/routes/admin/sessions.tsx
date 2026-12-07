import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
	useAdminSessions,
	useRevokeSession,
} from "#/features/admin/admin.hooks";
import { adminSessionsQueryOptions } from "#/features/admin/admin.queries";
import type { AdminSessionRecord } from "#/features/admin/admin.types";
import { AdminSessionsTable } from "#/features/admin/admin-sessions-table";
import { AdminPage, PageHeader } from "@/components/page-shell";
import {
	AlertDialog,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/sessions")({
	loader: ({ context }) =>
		context.queryClient.ensureQueryData(adminSessionsQueryOptions()),
	component: AdminSessionsPage,
});

function AdminSessionsPage() {
	const sessionsQuery = useAdminSessions();
	const revokeSessionMutation = useRevokeSession();
	const [target, setTarget] = useState<AdminSessionRecord | null>(null);

	async function confirmRevoke() {
		if (!target) return;
		const record = target;
		setTarget(null);
		await revokeSessionMutation.mutateAsync(record).catch(() => {});
	}

	return (
		<AdminPage>
			<PageHeader
				title="Sessions"
				description="Login sessions. End a session to sign that device out."
			/>

			<AdminSessionsTable
				records={sessionsQuery.data ?? []}
				onRevoke={setTarget}
				revokingId={
					revokeSessionMutation.isPending
						? (revokeSessionMutation.variables?.id ?? null)
						: null
				}
			/>

			<AlertDialog
				open={target !== null}
				onOpenChange={(open) => {
					if (!open) setTarget(null);
				}}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>End this session?</AlertDialogTitle>
						<AlertDialogDescription>
							{target
								? `${target.userName} will be signed out on that device.`
								: "This cannot be undone."}
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel
							className={cn(
								buttonVariants({ variant: "outline" }),
								"bg-background",
							)}
						>
							Cancel
						</AlertDialogCancel>
						<Button
							type="button"
							variant="destructive"
							onClick={() => void confirmRevoke()}
						>
							{revokeSessionMutation.isPending ? <Spinner /> : null}
							End session
						</Button>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</AdminPage>
	);
}
