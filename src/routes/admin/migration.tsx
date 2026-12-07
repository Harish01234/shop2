import { createFileRoute, Outlet } from "@tanstack/react-router";
import { adminOverviewQueryOptions } from "#/features/admin/admin.queries";
import { AdminMigrationNav } from "#/features/admin/admin-migration-nav";
import {
	AdminMigrationDateFormatField,
	MigrationCsvDateOrderProvider,
	useMigrationCsvDateOrder,
} from "#/features/admin/component/admin-migration-date-format-field";
import { AdminPage, PageHeader } from "@/components/page-shell";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";

export const Route = createFileRoute("/admin/migration")({
	loader: ({ context }) =>
		context.queryClient.ensureQueryData(adminOverviewQueryOptions()),
	component: AdminMigrationLayout,
});

function AdminMigrationLayout() {
	return (
		<MigrationCsvDateOrderProvider>
			<AdminMigrationLayoutContent />
		</MigrationCsvDateOrderProvider>
	);
}

function AdminMigrationLayoutContent() {
	const { dateOrder, setDateOrder } = useMigrationCsvDateOrder();

	return (
		<AdminPage>
			<PageHeader
				title="Migration"
				description="Upload CSV files to import Jinis or JinisChara records."
			/>

			<Card className="max-w-xl shadow-none">
				<CardHeader>
					<CardTitle>CSV date format</CardTitle>
					<CardDescription>
						Choose how dates are written in your file. Use Month / Day / Year
						for US-style dates like 08/25/2026.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<AdminMigrationDateFormatField
						value={dateOrder}
						onValueChange={setDateOrder}
					/>
				</CardContent>
			</Card>

			<AdminMigrationNav />
			<Outlet />
		</AdminPage>
	);
}
