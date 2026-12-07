import { useRef } from "react";

import {
	Card,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export type ListSummaryItem = {
	label: string;
	value: string;
};

export function useListSummaryLoading(
	scopeKey: string,
	isFetching: boolean,
	hasData: boolean,
) {
	const settledScope = useRef<string | null>(null);
	if (hasData && !isFetching) {
		settledScope.current = scopeKey;
	}
	if (!hasData) return isFetching;
	return isFetching && settledScope.current !== scopeKey;
}

export function ListSummary({
	items,
	loading,
}: {
	items: ListSummaryItem[];
	loading: boolean;
}) {
	return (
		<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
			{items.map((item) => (
				<Card key={item.label} size="sm" className="shadow-none">
					<CardHeader className="gap-1">
						<CardDescription className="text-xs">{item.label}</CardDescription>
						{loading ? (
							<Skeleton className="h-7 w-24" />
						) : (
							<CardTitle className="text-xl tracking-tight tabular-nums">
								{item.value}
							</CardTitle>
						)}
					</CardHeader>
				</Card>
			))}
		</div>
	);
}
