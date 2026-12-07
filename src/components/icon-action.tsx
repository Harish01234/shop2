import type { ComponentProps } from "react";

import { Button } from "@/components/ui/button";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@/components/ui/tooltip";

type IconActionProps = ComponentProps<typeof Button> & {
	label: string;
};

export function IconAction({
	label,
	children,
	type = "button",
	size = "icon-sm",
	variant = "ghost",
	...props
}: IconActionProps) {
	return (
		<Tooltip>
			<TooltipTrigger
				render={
					<Button
						type={type}
						size={size}
						variant={variant}
						aria-label={label}
						{...props}
					/>
				}
			>
				{children}
			</TooltipTrigger>
			<TooltipContent>{label}</TooltipContent>
		</Tooltip>
	);
}
