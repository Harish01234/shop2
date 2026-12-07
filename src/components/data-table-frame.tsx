import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function DataTableFrame({
	children,
	className,
}: {
	children: ReactNode;
	className?: string;
}) {
	return (
		<div
			className={cn(
				"min-w-0 overflow-x-auto rounded-xl border border-border bg-card",
				className,
			)}
		>
			{children}
		</div>
	);
}

export const numericCellClass = "text-right tabular-nums";
export const stickyActionClass = "sticky-action text-right";
