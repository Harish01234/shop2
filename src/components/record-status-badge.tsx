import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function RecordStatusBadge({ active }: { active: boolean }) {
	return (
		<Badge
			variant="outline"
			className={cn(
				active
					? "border-emerald-600/25 bg-emerald-600/10 text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-200"
					: "text-muted-foreground",
			)}
		>
			{active ? "Open" : "Settled"}
		</Badge>
	);
}

export function MetalTypeBadge({ type }: { type: string }) {
	return (
		<Badge
			variant="outline"
			className={cn(
				type === "GOLD" &&
					"border-amber-600/25 bg-amber-500/10 text-amber-900 dark:border-amber-300/30 dark:text-amber-100",
				type === "SILVER" &&
					"border-slate-400/40 bg-slate-500/10 text-slate-700 dark:text-slate-200",
			)}
		>
			{type}
		</Badge>
	);
}
