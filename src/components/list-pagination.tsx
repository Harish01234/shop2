import { pageCount } from "#/lib/pagination";
import {
	Pagination,
	PaginationContent,
	PaginationItem,
	PaginationNext,
	PaginationPrevious,
} from "@/components/ui/pagination";

type ListPaginationProps = {
	page: number;
	pageSize: number;
	total: number;
	onPageChange: (page: number) => void;
};

export function ListPagination({
	page,
	pageSize,
	total,
	onPageChange,
}: ListPaginationProps) {
	const pages = pageCount(total, pageSize);
	const start = (page - 1) * pageSize + 1;
	const end = Math.min(page * pageSize, total);

	if (total === 0) return null;

	return (
		<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
			<p className="text-sm text-muted-foreground tabular-nums">
				{`Showing ${start.toLocaleString("en-IN")}–${end.toLocaleString("en-IN")} of ${total.toLocaleString("en-IN")}`}
			</p>
			{total > pageSize ? (
				<Pagination className="mx-0 w-auto justify-end">
					<PaginationContent>
						<PaginationItem>
							<PaginationPrevious
								href="#"
								aria-disabled={page <= 1}
								className={
									page <= 1 ? "pointer-events-none opacity-50" : undefined
								}
								onClick={(event) => {
									event.preventDefault();
									if (page > 1) onPageChange(page - 1);
								}}
							/>
						</PaginationItem>
						<PaginationItem>
							<span className="px-2 text-sm text-muted-foreground tabular-nums">
								Page {page} of {pages}
							</span>
						</PaginationItem>
						<PaginationItem>
							<PaginationNext
								href="#"
								aria-disabled={page >= pages}
								className={
									page >= pages ? "pointer-events-none opacity-50" : undefined
								}
								onClick={(event) => {
									event.preventDefault();
									if (page < pages) onPageChange(page + 1);
								}}
							/>
						</PaginationItem>
					</PaginationContent>
				</Pagination>
			) : null}
		</div>
	);
}
