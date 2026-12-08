import { LogOutIcon } from "lucide-react";

import { isAdminRole } from "#/lib/admin-role";
import { authClient } from "#/lib/auth-client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type UserMenuUser = {
	name?: string | null;
	email?: string | null;
	image?: string | null;
	role?: string | null;
};

function roleLabel(role?: string | null) {
	if (!role) return null;
	if (role === "admin") return "Admin";
	if (role === "user") return "User";
	return role;
}

function initials(name?: string | null, email?: string | null) {
	const source = name?.trim() || email?.trim() || "U";
	return source.charAt(0).toUpperCase();
}

function UserMenu({ user }: { user: UserMenuUser }) {
	const role = roleLabel(user.role);

	async function handleSignOut() {
		await authClient.signOut();
		window.location.assign("/signin");
	}

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				className={cn(
					buttonVariants({ variant: "ghost", size: "icon" }),
					"rounded-full",
				)}
				aria-label="Open account menu"
			>
				<Avatar size="sm">
					{user.image ? <AvatarImage src={user.image} alt="" /> : null}
					<AvatarFallback>{initials(user.name, user.email)}</AvatarFallback>
				</Avatar>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="w-72 p-0">
				<DropdownMenuGroup>
					<DropdownMenuLabel className="p-0 font-normal">
						<div className="flex items-center gap-3 border-b border-border bg-muted/40 px-3 py-3">
							<Avatar className="size-11">
								{user.image ? <AvatarImage src={user.image} alt="" /> : null}
								<AvatarFallback className="text-sm">
									{initials(user.name, user.email)}
								</AvatarFallback>
							</Avatar>
							<div className="min-w-0">
								<p className="truncate text-sm font-medium text-foreground">
									{user.name || "Account"}
								</p>
								{user.email ? (
									<p className="truncate text-xs text-muted-foreground">
										{user.email}
									</p>
								) : null}
								{role ? (
									<Badge
										variant={isAdminRole(user.role) ? "default" : "secondary"}
										className={cn(
											"mt-1.5",
											isAdminRole(user.role) &&
												"border-primary/20 bg-primary/15 text-primary",
										)}
									>
										{role}
									</Badge>
								) : null}
							</div>
						</div>
					</DropdownMenuLabel>
				</DropdownMenuGroup>
				<div className="p-1">
					<DropdownMenuItem
						variant="destructive"
						onClick={() => void handleSignOut()}
					>
						<LogOutIcon />
						Sign out
					</DropdownMenuItem>
				</div>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}

function HeaderFromSession() {
	const { data: session, isPending } = authClient.useSession();

	if (isPending) {
		return <Skeleton className="size-8 rounded-full" />;
	}

	if (!session?.user) {
		return null;
	}

	return <UserMenu user={session.user} />;
}

export default function BetterAuthHeader({
	user,
}: {
	user?: UserMenuUser | null;
}) {
	if (user) {
		return <UserMenu user={user} />;
	}

	return <HeaderFromSession />;
}
