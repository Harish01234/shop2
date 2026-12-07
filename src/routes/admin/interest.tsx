import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AlertCircleIcon } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { AdvanceSearchFilter } from "#/features/interest/component/AdvanceSearchFilter";
import { InterestImportModal } from "#/features/interest/component/interest-import-modal";
import { InterestModal } from "#/features/interest/component/interest-modal";
import { InterestTable } from "#/features/interest/component/interest-table";
import {
	countActiveFilters,
	filtersFromSearch,
	type InterestFilterValues,
	parseInterestSearch,
	toDeleteAllInterestInput,
} from "#/features/interest/interest.filters";
import {
	useDeleteAllInterest,
	useDeleteInterest,
	useInterestList,
} from "#/features/interest/interest.hooks";
import {
	interestKeys,
	interestListQueryOptions,
} from "#/features/interest/interest.queries";
import type {
	InterestRecord,
	InterestSource,
} from "#/features/interest/interest.types";
import { formatJinisCredit } from "#/features/jinis/jinis.utils";
import { clampedListPage } from "#/lib/pagination";
import { loadListQuery } from "#/lib/query-options";
import { ListPagination } from "@/components/list-pagination";
import { ListSummary, useListSummaryLoading } from "@/components/list-summary";
import { AdminPage, PageHeader } from "@/components/page-shell";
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

export const Route = createFileRoute("/admin/interest")({
	validateSearch: (search: Record<string, unknown>) =>
		parseInterestSearch(search),
	loaderDeps: ({ search }) => search,
	loader: ({ context, deps }) => {
		const filters = filtersFromSearch(deps);
		return loadListQuery(
			context.queryClient,
			interestListQueryOptions(deps.source, filters, deps.page),
		);
	},
	pendingComponent: InterestListPending,
	errorComponent: InterestListError,
	component: AdminInterestPage,
});

function InterestListPending() {
	return (
		<AdminPage>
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
				<Skeleton className="h-8 w-24" />
			</div>
			<Skeleton className="h-64 w-full rounded-xl" />
		</AdminPage>
	);
}

function InterestListError({
	error,
	reset,
}: {
	error: Error;
	reset: () => void;
}) {
	const queryClient = useQueryClient();

	return (
		<AdminPage>
			<Alert variant="destructive">
				<AlertCircleIcon />
				<AlertTitle>Could not load Interest</AlertTitle>
				<AlertDescription>{error.message}</AlertDescription>
			</Alert>
			<div>
				<Button
					type="button"
					onClick={() => {
						void queryClient.invalidateQueries({ queryKey: interestKeys.all });
						reset();
					}}
				>
					Try again
				</Button>
			</div>
		</AdminPage>
	);
}

function AdminInterestPage() {
	const search = Route.useSearch();
	const currentSource: InterestSource = search.source;
	const filters = filtersFromSearch(search);
	const page = search.page ?? 1;
	const navigate = useNavigate({ from: "/admin/interest" });
	const interestQuery = useInterestList(currentSource, filters, page);
	const deleteMutation = useDeleteInterest();
	const deleteAllMutation = useDeleteAllInterest();

	const [modalOpen, setModalOpen] = useState(false);
	const [importOpen, setImportOpen] = useState(false);
	const [editingRecord, setEditingRecord] = useState<
		InterestRecord | undefined
	>();
	const [deleteTarget, setDeleteTarget] = useState<InterestRecord | null>(null);
	const [deleteAllOpen, setDeleteAllOpen] = useState(false);

	const records = interestQuery.data?.records ?? [];
	const totalMatching = interestQuery.data?.total ?? 0;
	const summaryLoading = useListSummaryLoading(
		JSON.stringify({ source: currentSource, filters }),
		interestQuery.isFetching,
		Boolean(interestQuery.data),
	);

	const handleFiltersChange = useCallback(
		(nextFilters: InterestFilterValues) => {
			void navigate({
				replace: true,
				search: {
					source: currentSource,
					...nextFilters,
					page: 1,
				},
			});
		},
		[currentSource, navigate],
	);

	useEffect(() => {
		const data = interestQuery.data;
		if (!data || interestQuery.isPlaceholderData) return;
		const nextPage = clampedListPage(page, data.total, data.pageSize);
		if (nextPage === page) return;
		void navigate({
			replace: true,
			search: (prev) => ({ ...prev, page: nextPage }),
		});
	}, [interestQuery.data, interestQuery.isPlaceholderData, navigate, page]);

	function openCreateModal() {
		setEditingRecord(undefined);
		setModalOpen(true);
	}

	function openEditModal(record: InterestRecord) {
		setEditingRecord(record);
		setModalOpen(true);
	}

	async function confirmDeleteAll() {
		try {
			await deleteAllMutation.mutateAsync(
				toDeleteAllInterestInput(currentSource, filters),
			);
			setDeleteAllOpen(false);
		} catch {
			// Error toast is handled by the mutation.
		}
	}

	async function confirmDelete() {
		if (!deleteTarget) return;

		try {
			await deleteMutation.mutateAsync(deleteTarget);
			setDeleteTarget(null);
		} catch {
			// Error toast is handled by the mutation.
		}
	}

	if (!interestQuery.data && interestQuery.isPending) {
		return <InterestListPending />;
	}

	return (
		<AdminPage>
			<PageHeader
				title="Interest"
				description="Payments against Jinis, JinisChara, or a person."
				actions={
					<div className="flex flex-wrap gap-2">
						<Button type="button" onClick={openCreateModal}>
							Create Interest
						</Button>
						<Button
							type="button"
							variant="outline"
							onClick={() => setImportOpen(true)}
						>
							Import
						</Button>
						<Button
							type="button"
							variant="destructive"
							disabled={totalMatching === 0 || deleteAllMutation.isPending}
							onClick={() => setDeleteAllOpen(true)}
						>
							{deleteAllMutation.isPending ? <Spinner /> : null}
							Delete All
						</Button>
					</div>
				}
			/>

			<ViewTabs>
				<Link
					to="/admin/interest"
					search={(prev) => ({ ...prev, source: "all", page: 1 })}
					className={viewTabClass(currentSource === "all")}
				>
					All
				</Link>
				<Link
					to="/admin/interest"
					search={(prev) => ({ ...prev, source: "jinis", page: 1 })}
					className={viewTabClass(currentSource === "jinis")}
				>
					Jinis
				</Link>
				<Link
					to="/admin/interest"
					search={(prev) => ({ ...prev, source: "jinischara", page: 1 })}
					className={viewTabClass(currentSource === "jinischara")}
				>
					JinisChara
				</Link>
				<Link
					to="/admin/interest"
					search={(prev) => ({ ...prev, source: "person", page: 1 })}
					className={viewTabClass(currentSource === "person")}
				>
					Person
				</Link>
			</ViewTabs>

			<AdvanceSearchFilter
				filters={filters}
				onChange={handleFiltersChange}
				totalCount={totalMatching}
				pending={interestQuery.isFetching}
			/>

			{interestQuery.data ? (
				<ListSummary
					loading={summaryLoading}
					items={[
						{
							label: "Matching records",
							value: String(interestQuery.data.total),
						},
						{
							label: "Total interest",
							value: formatJinisCredit(interestQuery.data.summary?.amount ?? 0),
						},
					]}
				/>
			) : null}

			{interestQuery.isError ? (
				<Alert variant="destructive">
					<AlertCircleIcon />
					<AlertTitle>Could not load Interest</AlertTitle>
					<AlertDescription>{interestQuery.error.message}</AlertDescription>
				</Alert>
			) : null}

			{interestQuery.isFetching && records.length === 0 ? (
				<Skeleton className="h-64 w-full rounded-xl" />
			) : (
				<InterestTable
					records={records}
					onCreate={openCreateModal}
					onEdit={openEditModal}
					onDelete={setDeleteTarget}
					filtered={countActiveFilters(filters) > 0}
				/>
			)}

			<ListPagination
				page={interestQuery.data?.page ?? page}
				pageSize={interestQuery.data?.pageSize ?? 50}
				total={interestQuery.data?.total ?? 0}
				onPageChange={(nextPage) => {
					void navigate({
						search: (prev) => ({ ...prev, page: nextPage }),
					});
				}}
			/>

			<InterestModal
				open={modalOpen}
				onOpenChange={setModalOpen}
				interest={editingRecord}
				onSuccess={() => {
					setEditingRecord(undefined);
				}}
			/>

			<InterestImportModal open={importOpen} onOpenChange={setImportOpen} />

			<AlertDialog
				open={deleteAllOpen}
				onOpenChange={(open) => {
					if (!open && !deleteAllMutation.isPending) {
						setDeleteAllOpen(false);
					}
				}}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>
							Delete all matching Interest records?
						</AlertDialogTitle>
						<AlertDialogDescription>
							{totalMatching === 1
								? "1 interest record"
								: `All ${totalMatching} interest records`}{" "}
							matching the current tab and filters will be removed permanently.
							Linked Jinis and JinisChara records will not be changed. This
							cannot be undone.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel
							className={cn(
								buttonVariants({ variant: "outline" }),
								"bg-background",
							)}
							disabled={deleteAllMutation.isPending}
						>
							Cancel
						</AlertDialogCancel>
						<Button
							type="button"
							variant="destructive"
							disabled={deleteAllMutation.isPending || totalMatching === 0}
							onClick={() => void confirmDeleteAll()}
						>
							{deleteAllMutation.isPending ? <Spinner /> : null}
							Delete {totalMatching === 1 ? "1 record" : `all ${totalMatching}`}
						</Button>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>

			<AlertDialog
				open={deleteTarget !== null}
				onOpenChange={(open) => {
					if (!open && !deleteMutation.isPending) {
						setDeleteTarget(null);
					}
				}}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Delete this Interest?</AlertDialogTitle>
						<AlertDialogDescription>
							{deleteTarget
								? `${deleteTarget.amount.toLocaleString("en-IN")} will be removed permanently.`
								: "This action cannot be undone."}
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel
							className={cn(
								buttonVariants({ variant: "outline" }),
								"bg-background",
							)}
							disabled={deleteMutation.isPending}
						>
							Cancel
						</AlertDialogCancel>
						<Button
							type="button"
							variant="destructive"
							disabled={deleteMutation.isPending}
							onClick={() => void confirmDelete()}
						>
							{deleteMutation.isPending ? <Spinner /> : null}
							Delete
						</Button>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</AdminPage>
	);
}
