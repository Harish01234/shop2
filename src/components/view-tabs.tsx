import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function ViewTabs({
	children,
	className,
}: {
	children: ReactNode;
	className?: string;
}) {
	return (
		<div
			className={cn(
				"inline-flex max-w-full flex-wrap gap-0.5 rounded-lg bg-muted p-1",
				className,
			)}
		>
			{children}
		</div>
	);
}

export function viewTabClass(active: boolean) {
	return cn(
		"inline-flex h-8 items-center rounded-md px-3 text-sm font-medium transition-colors",
		active
			? "bg-background text-foreground shadow-sm ring-1 ring-foreground/10"
			: "text-muted-foreground hover:text-foreground",
	);
}
