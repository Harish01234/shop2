import { Link } from "@tanstack/react-router";
import {
	GemIcon,
	HomeIcon,
	MenuIcon,
	PercentIcon,
	ShieldIcon,
} from "lucide-react";
import { useState } from "react";
import BetterAuthHeader from "#/integrations/better-auth/header-user";
import { isAdminRole } from "#/lib/admin-role";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import {
	Sheet,
	SheetContent,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

type AppHeaderUser = {
	name?: string | null;
	email?: string | null;
	image?: string | null;
	role?: string | null;
};

const navLinkClass =
	"inline-flex h-8 items-center gap-2 rounded-md px-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground data-[status=active]:bg-muted data-[status=active]:text-foreground";

export function BrandMark() {
	return (
		<span className="flex items-center gap-2 font-heading text-base font-medium tracking-tight text-foreground">
			<span className="flex size-7 items-center justify-center rounded-md bg-primary text-xs font-semibold text-primary-foreground">
				I
			</span>
			Interest
		</span>
	);
}

export function AppHeader({
	user,
	containerClassName,
}: {
	user?: AppHeaderUser | null;
	containerClassName?: string;
}) {
	const [menuOpen, setMenuOpen] = useState(false);
	const showAdmin = isAdminRole(user?.role);

	return (
		<header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
			<div
				className={cn(
					"mx-auto flex h-14 w-full items-center gap-3 px-4 md:px-6",
					containerClassName ?? "max-w-7xl",
				)}
			>
				<Link to="/" className="shrink-0">
					<BrandMark />
				</Link>

				<nav className="hidden items-center gap-0.5 md:flex">
					<Link to="/" activeOptions={{ exact: true }} className={navLinkClass}>
						<HomeIcon className="size-4" />
						Home
					</Link>
					{showAdmin ? (
						<>
							<Link
								to="/jinis"
								search={{ view: "open" }}
								className={navLinkClass}
							>
								<GemIcon className="size-4" />
								Jinis
							</Link>
							<Link
								to="/jinischara"
								search={{ view: "open" }}
								className={navLinkClass}
							>
								<PercentIcon className="size-4" />
								JinisChara
							</Link>
							<Link to="/admin" className={navLinkClass}>
								<ShieldIcon className="size-4" />
								Admin
							</Link>
						</>
					) : null}
				</nav>

				<div className="ml-auto flex items-center gap-1">
					<ThemeToggle />
					<div className="hidden md:block">
						<BetterAuthHeader user={user} />
					</div>
					<Sheet open={menuOpen} onOpenChange={setMenuOpen}>
						<SheetTrigger
							className={cn(
								buttonVariants({ variant: "ghost", size: "icon" }),
								"md:hidden",
							)}
							aria-label="Open menu"
						>
							<MenuIcon />
						</SheetTrigger>
						<SheetContent side="right" className="w-72">
							<SheetHeader>
								<SheetTitle>Menu</SheetTitle>
							</SheetHeader>
							<nav className="flex flex-col gap-1 px-4">
								<Link
									to="/"
									activeOptions={{ exact: true }}
									className={cn(navLinkClass, "w-full justify-start")}
									onClick={() => setMenuOpen(false)}
								>
									<HomeIcon className="size-4" />
									Home
								</Link>
								{showAdmin ? (
									<>
										<Link
											to="/jinis"
											search={{ view: "open" }}
											className={cn(navLinkClass, "w-full justify-start")}
											onClick={() => setMenuOpen(false)}
										>
											<GemIcon className="size-4" />
											Jinis
										</Link>
										<Link
											to="/jinischara"
											search={{ view: "open" }}
											className={cn(navLinkClass, "w-full justify-start")}
											onClick={() => setMenuOpen(false)}
										>
											<PercentIcon className="size-4" />
											JinisChara
										</Link>
										<Link
											to="/admin"
											className={cn(navLinkClass, "w-full justify-start")}
											onClick={() => setMenuOpen(false)}
										>
											<ShieldIcon className="size-4" />
											Admin
										</Link>
									</>
								) : null}
								<div className="mt-3 flex items-center justify-between border-t border-border pt-3">
									<span className="text-sm text-muted-foreground">Account</span>
									<BetterAuthHeader user={user} />
								</div>
							</nav>
						</SheetContent>
					</Sheet>
				</div>
			</div>
		</header>
	);
}
