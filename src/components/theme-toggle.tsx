import { MoonIcon, SunIcon } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@/components/ui/tooltip";

function getIsDark() {
	return document.documentElement.classList.contains("dark");
}

function applyTheme(dark: boolean) {
	document.documentElement.classList.toggle("dark", dark);
	localStorage.setItem("theme", dark ? "dark" : "light");
}

export function ThemeToggle() {
	const [dark, setDark] = useState(false);

	useEffect(() => {
		setDark(getIsDark());
	}, []);

	const label = dark ? "Switch to light mode" : "Switch to dark mode";

	return (
		<Tooltip>
			<TooltipTrigger
				render={
					<Button
						type="button"
						variant="ghost"
						size="icon"
						aria-label={label}
						onClick={() => {
							const next = !getIsDark();
							applyTheme(next);
							setDark(next);
						}}
					/>
				}
			>
				{dark ? <SunIcon /> : <MoonIcon />}
			</TooltipTrigger>
			<TooltipContent>{label}</TooltipContent>
		</Tooltip>
	);
}
