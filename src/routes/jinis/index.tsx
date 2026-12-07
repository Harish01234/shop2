import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AlertCircleIcon } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { AdvanceSearchFilter } from "#/features/jinis/component/AdvanceSearchFilter";
import { JinisModal } from "#/features/jinis/component/jinis-modal";
import { JinisTable } from "#/features/jinis/component/jinis-table";
import {
	buildJinisSearch,
	countActiveFilters,
	filtersFromSearch,
	type JinisFilterValues,
	parseJinisSearch,
} from "#/features/jinis/jinis.filters";
import {
	useDeleteJinis,
	useJinisList,
	useToggleJinis,
} from "#/features/jinis/jinis.hooks";
import {
	jinisKeys,
	jinisListQueryOptions,
} from "#/features/jinis/jinis.queries";
import type { JinisRecord, JinisView } from "#/features/jinis/jinis.types";
import {
	formatJinisCredit,
	formatJinisWeight,
} from "#/features/jinis/jinis.utils";
import { clampedListPage } from "#/lib/pagination";
import { loadListQuery } from "#/lib/query-options";
import { ListPagination } from "@/components/list-pagination";
import { ListSummary, useListSummaryLoading } from "@/components/list-summary";
import { AppPage, PageHeader } from "@/components/page-shell";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { ViewTabs, viewTabClass } from "@/components/view-tabs";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/jinis/")({
	validateSearch: (search: Record<string, unknown>) => parseJinisSearch(search),
	loaderDeps: ({ search }) => search,
	loader: ({ context, deps }) => {
		const filters = filtersFromSearch(deps);
		return loadListQuery(
			context.queryClient,
			jinisListQueryOptions(deps.view, filters, deps.page, deps.slNoSort),
		);
	},
	pendingComponent: JinisListPending,
	errorComponent: JinisListError,
	component: JinisListPage,
});

function JinisListPending() {
	return (
		<AppPage>
			<div className="flex items-center justify-between gap-3">
				<div className="flex flex-col gap-2">
					<Skeleton className="h-8 w-28" />
					<Skeleton className="h-4 w-52" />
				</div>
				<Skeleton className="h-8 w-28" />
			</div>
			<div className="flex gap-2">
				<Skeleton className="h-8 w-16" />
				<Skeleton className="h-8 w-20" />
				<Skeleton className="h-8 w-12" />
			</div>
			<Skeleton className="h-64 w-full rounded-xl" />
		</AppPage>
	);
}

function JinisListError({ error, reset }: { error: Error; reset: () => void }) {
	const queryClient = useQueryClient();

	return (
		<AppPage>
			<Alert variant="destructive">
				<AlertCircleIcon />
				<AlertTitle>Could not load Jinis</AlertTitle>
				<AlertDescription>{error.message}</AlertDescription>
			</Alert>
			<div>
				<Button
					type="button"
					onClick={() => {
						void queryClient.invalidateQueries({ queryKey: jinisKeys.all });
						reset();
					}}
				>
					Try again
				</Button>
			</div>
		</AppPage>
	);
}

function JinisListPage() {
	const search = Route.useSearch();
	const currentView: JinisView = search.view;
	const filters = filtersFromSearch(search);
	const page = search.page ?? 1;
	const slNoSort = search.slNoSort ?? "desc";
	const navigate = useNavigate({ from: "/jinis/" });
	const jinisQuery = useJinisList(currentView, filters, page, slNoSort);
	const deleteJinisMutation = useDeleteJinis();
	const toggleJinisMutation = useToggleJinis();

	const [modalOpen, setModalOpen] = useState(false);
	const [editingRecord, setEditingRecord] = useState<JinisRecord | undefined>();
	const [deleteTarget, setDeleteTarget] = useState<JinisRecord | null>(null);

	const records = jinisQuery.data?.records ?? [];
	const matchingTotal = jinisQuery.data?.total ?? 0;
	const summary = jinisQuery.data?.summary;
	const summaryLoading = useListSummaryLoading(
		JSON.stringify({ view: currentView, filters }),
		jinisQuery.isFetching,
		Boolean(jinisQuery.data),
	);
	const togglingId = toggleJinisMutation.isPending
		? (toggleJinisMutation.variables?.record.id ?? null)
		: null;

	const handleFiltersChange = useCallback(
		(nextFilters: JinisFilterValues) => {
			void navigate({
				replace: true,
				search: buildJinisSearch(currentView, nextFilters, {
					page: 1,
					slNoSort,
				}),
			});
		},
		[currentView, navigate, slNoSort],
	);

	useEffect(() => {
		const data = jinisQuery.data;
		if (!data || jinisQuery.isPlaceholderData) return;
		const nextPage = clampedListPage(page, data.total, data.pageSize);
		if (nextPage === page) return;
		void navigate({
			replace: true,
			search: (prev) => ({ ...prev, page: nextPage }),
		});
	}, [jinisQuery.data, jinisQuery.isPlaceholderData, navigate, page]);

	function toggleSlNoSort() {
		void navigate({
			search: (prev) => ({
				...prev,
				slNoSort: slNoSort === "desc" ? "asc" : "desc",
				page: 1,
			}),
		});
	}

	function openCreateModal() {
		setEditingRecord(undefined);
		setModalOpen(true);
	}

	function openEditModal(record: JinisRecord) {
		setEditingRecord(record);
		setModalOpen(true);
	}

	function handleToggleActive(record: JinisRecord, active: boolean) {
		toggleJinisMutation.mutate({ record, active });
	}

	async function confirmDelete() {
		if (!deleteTarget) return;

		try {
			await deleteJinisMutation.mutateAsync(deleteTarget);
			setDeleteTarget(null);
		} catch {
			// Error toast is handled by the mutation.
		}
	}

	if (!jinisQuery.data && jinisQuery.isPending) {
		return <JinisListPending />;
	}

	return (
		<AppPage>
			<PageHeader
				title="Jinis"
				description="Loans against gold or silver."
				actions={
					<Button type="button" onClick={openCreateModal}>
						Create Jinis
					</Button>
				}
			/>

			<ViewTabs>
				<Link
					to="/jinis"
					search={(prev) => ({ ...prev, view: "open", page: 1 })}
					className={viewTabClass(currentView === "open")}
				>
					Open
				</Link>
				<Link
					to="/jinis"
					search={(prev) => ({ ...prev, view: "settled", page: 1 })}
					className={viewTabClass(currentView === "settled")}
				>
					Settled
				</Link>
				<Link
					to="/jinis"
					search={(prev) => ({ ...prev, view: "all", page: 1 })}
					className={viewTabClass(currentView === "all")}
				>
					All
				</Link>
			</ViewTabs>

			<AdvanceSearchFilter
				filters={filters}
				onChange={handleFiltersChange}
				totalCount={matchingTotal}
				pending={jinisQuery.isFetching}
			/>

			{jinisQuery.data ? (
				<ListSummary
					loading={summaryLoading}
					items={[
						{ label: "Matching records", value: String(jinisQuery.data.total) },
						{
							label: "Total loan",
							value: formatJinisCredit(summary?.credit ?? 0),
						},
						{
							label: "Gold weight",
							value:
								formatJinisWeight(summary?.goldWeight ?? "0.000") ?? "0.000 g",
						},
						{
							label: "Silver weight",
							value:
								formatJinisWeight(summary?.silverWeight ?? "0.000") ??
								"0.000 g",
						},
					]}
				/>
			) : null}

			{jinisQuery.isError ? (
				<Alert variant="destructive">
					<AlertCircleIcon />
					<AlertTitle>Could not load Jinis</AlertTitle>
					<AlertDescription>{jinisQuery.error.message}</AlertDescription>
				</Alert>
			) : null}

			{jinisQuery.isFetching && records.length === 0 ? (
				<Skeleton className="h-64 w-full rounded-xl" />
			) : (
				<JinisTable
					records={records}
					slNoSort={slNoSort}
					onSlNoSortToggle={toggleSlNoSort}
					onCreate={openCreateModal}
					onEdit={openEditModal}
					onDelete={setDeleteTarget}
					onToggleActive={handleToggleActive}
					togglingId={togglingId}
					filtered={countActiveFilters(filters) > 0}
				/>
			)}

			<ListPagination
				page={jinisQuery.data?.page ?? page}
				pageSize={jinisQuery.data?.pageSize ?? 50}
				total={jinisQuery.data?.total ?? 0}
				onPageChange={(nextPage) => {
					void navigate({
						search: (prev) => ({ ...prev, page: nextPage }),
					});
				}}
			/>

			<JinisModal
				open={modalOpen}
				onOpenChange={setModalOpen}
				jinis={editingRecord}
				onSuccess={() => {
					setEditingRecord(undefined);
				}}
			/>

			<AlertDialog
				open={deleteTarget !== null}
				onOpenChange={(open) => {
					if (!open && !deleteJinisMutation.isPending) {
						setDeleteTarget(null);
					}
				}}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Delete this Jinis?</AlertDialogTitle>
						<AlertDialogDescription>
							{deleteTarget
								? `#${deleteTarget.slNo} · ${deleteTarget.name} will be removed permanently.`
								: "This action cannot be undone."}
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel
							className={cn(
								buttonVariants({ variant: "outline" }),
								"bg-background",
							)}
							disabled={deleteJinisMutation.isPending}
						>
							Cancel
						</AlertDialogCancel>
						<Button
							type="button"
							variant="destructive"
							disabled={deleteJinisMutation.isPending}
							onClick={() => void confirmDelete()}
						>
							{deleteJinisMutation.isPending ? <Spinner /> : null}
							Delete
						</Button>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</AppPage>
	);
}
