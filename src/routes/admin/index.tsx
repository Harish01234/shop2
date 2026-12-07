import { createFileRoute, Link } from "@tanstack/react-router";
import {
	BanknoteIcon,
	DatabaseIcon,
	DownloadIcon,
	IndianRupeeIcon,
	MonitorIcon,
	ScaleIcon,
	UsersIcon,
} from "lucide-react";

import { useAdminOverview } from "#/features/admin/admin.hooks";
import { adminOverviewQueryOptions } from "#/features/admin/admin.queries";
import { useTotalInterest } from "#/features/interest/interest.hooks";
import { totalInterestQueryOptions } from "#/features/interest/interest.queries";
import {
	useActiveJinisTotal,
	useActiveJinisWeights,
} from "#/features/jinis/jinis.hooks";
import {
	activeJinisTotalQueryOptions,
	activeJinisWeightsQueryOptions,
} from "#/features/jinis/jinis.queries";
import { formatJinisCredit } from "#/features/jinis/jinis.utils";
import { useActiveJinisCharaTotal } from "#/features/jinischara/jinischara.hooks";
import { activeJinisCharaTotalQueryOptions } from "#/features/jinischara/jinischara.queries";
import { AdminPage, PageHeader } from "@/components/page-shell";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/")({
	loader: ({ context }) =>
		Promise.all([
			context.queryClient.ensureQueryData(adminOverviewQueryOptions()),
			context.queryClient.ensureQueryData(activeJinisTotalQueryOptions()),
			context.queryClient.ensureQueryData(activeJinisWeightsQueryOptions()),
			context.queryClient.ensureQueryData(activeJinisCharaTotalQueryOptions()),
			context.queryClient.ensureQueryData(totalInterestQueryOptions()),
		]),
	component: AdminDashboardPage,
});

function AdminDashboardPage() {
	const overviewQuery = useAdminOverview();
	const activeTotalQuery = useActiveJinisTotal();
	const activeWeightsQuery = useActiveJinisWeights();
	const activeCharaTotalQuery = useActiveJinisCharaTotal();
	const totalInterestQuery = useTotalInterest();
	const data = overviewQuery.data;

	return (
		<AdminPage>
			<PageHeader
				title="Dashboard"
				description="Overview of users, sessions, Jinis, and JinisChara."
			/>

			<section className="flex flex-col gap-3">
				<h2 className="text-sm font-medium text-muted-foreground">Records</h2>
				<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
					<StatCard
						title="Users"
						value={data?.userCount}
						icon={UsersIcon}
						loading={overviewQuery.isPending}
					/>
					<StatCard
						title="Active sessions"
						value={data?.activeSessionCount}
						icon={MonitorIcon}
						loading={overviewQuery.isPending}
					/>
					<StatCard
						title="Jinis"
						value={data?.jinisCount}
						icon={DatabaseIcon}
						loading={overviewQuery.isPending}
					/>
				</div>
			</section>

			<section className="flex flex-col gap-3">
				<h2 className="text-sm font-medium text-muted-foreground">Amounts</h2>
				<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
					<StatCard
						title="Total Active Jinis Credit"
						value={activeTotalQuery.data}
						icon={IndianRupeeIcon}
						loading={activeTotalQuery.isPending}
						format="inr"
					/>
					<StatCard
						title="Total Active JinisChara Credit"
						value={activeCharaTotalQuery.data}
						icon={IndianRupeeIcon}
						loading={activeCharaTotalQuery.isPending}
						format="inr"
					/>
					<StatCard
						title="Total Interest Collected"
						value={totalInterestQuery.data}
						icon={BanknoteIcon}
						loading={totalInterestQuery.isPending}
						format="inr"
					/>
				</div>
			</section>

			<section className="flex flex-col gap-3">
				<h2 className="text-sm font-medium text-muted-foreground">Weight</h2>
				<div className="grid gap-3 sm:grid-cols-2">
					<StatCard
						title="Total Gold Weight"
						value={activeWeightsQuery.data?.goldWeight}
						icon={ScaleIcon}
						loading={activeWeightsQuery.isPending}
						format="grams"
					/>
					<StatCard
						title="Total Silver Weight"
						value={activeWeightsQuery.data?.silverWeight}
						icon={ScaleIcon}
						loading={activeWeightsQuery.isPending}
						format="grams"
					/>
				</div>
			</section>

			<div className="grid gap-4 lg:grid-cols-[1fr_16rem]">
				<Card className="shadow-none">
					<CardHeader>
						<CardTitle>Recent activity</CardTitle>
						<CardDescription>Latest login sessions.</CardDescription>
					</CardHeader>
					<CardContent className="flex flex-col gap-3">
						{overviewQuery.isPending ? (
							<>
								<Skeleton className="h-10 w-full" />
								<Skeleton className="h-10 w-full" />
								<Skeleton className="h-10 w-full" />
							</>
						) : data?.recentSessions.length ? (
							data.recentSessions.map((session) => (
								<div
									key={session.id}
									className="flex items-center justify-between gap-3 border-b border-border pb-3 last:border-b-0 last:pb-0"
								>
									<div className="min-w-0">
										<p className="truncate text-sm font-medium">
											{session.userName}
										</p>
										<p className="truncate text-xs text-muted-foreground">
											{session.userEmail}
										</p>
									</div>
									<Badge variant={session.active ? "default" : "secondary"}>
										{session.active ? "Active" : "Expired"}
									</Badge>
								</div>
							))
						) : (
							<p className="text-sm text-muted-foreground">No sessions yet.</p>
						)}
					</CardContent>
				</Card>

				<Card className="shadow-none">
					<CardHeader>
						<CardTitle>Quick links</CardTitle>
						<CardDescription>Open other admin pages.</CardDescription>
					</CardHeader>
					<CardContent className="flex flex-col gap-2">
						<Link
							to="/admin/interest"
							search={{ source: "all" }}
							className={cn(
								buttonVariants({ variant: "outline" }),
								"justify-start",
							)}
						>
							<BanknoteIcon />
							Interest
						</Link>
						<Link
							to="/admin/sessions"
							className={cn(
								buttonVariants({ variant: "outline" }),
								"justify-start",
							)}
						>
							<MonitorIcon />
							Sessions
						</Link>
						<Link
							to="/admin/migration"
							className={cn(
								buttonVariants({ variant: "outline" }),
								"justify-start",
							)}
						>
							<DatabaseIcon />
							Migration
						</Link>
						<Link
							to="/admin/export"
							className={cn(
								buttonVariants({ variant: "outline" }),
								"justify-start",
							)}
						>
							<DownloadIcon />
							Export
						</Link>
					</CardContent>
				</Card>
			</div>
		</AdminPage>
	);
}

function StatCard({
	title,
	value,
	icon: Icon,
	loading,
	format = "integer",
}: {
	title: string;
	value?: number | string;
	icon: typeof UsersIcon;
	loading: boolean;
	format?: "integer" | "inr" | "grams";
}) {
	const display =
		format === "grams"
			? `${typeof value === "string" ? value : "0.000"} g`
			: format === "inr"
				? formatJinisCredit(typeof value === "number" ? value : 0)
				: String(value ?? 0);

	return (
		<Card className="shadow-none">
			<CardContent className="flex items-start justify-between gap-3">
				<div className="min-w-0">
					<p className="text-sm text-muted-foreground">{title}</p>
					{loading ? (
						<Skeleton className="mt-2 h-8 w-24" />
					) : (
						<p className="mt-1 font-heading text-2xl font-medium tracking-tight tabular-nums">
							{display}
						</p>
					)}
				</div>
				<span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
					<Icon className="size-4" />
				</span>
			</CardContent>
		</Card>
	);
}
