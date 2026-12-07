import { Link, useMatchRoute } from "@tanstack/react-router";

import { ViewTabs, viewTabClass } from "@/components/view-tabs";

export function AdminMigrationNav() {
	const matchRoute = useMatchRoute();
	const onJinisChara = Boolean(
		matchRoute({ to: "/admin/migration/jinischara" }),
	);
	const onJinis = !onJinisChara;

	return (
		<ViewTabs>
			<Link to="/admin/migration" className={viewTabClass(onJinis)}>
				Jinis
			</Link>
			<Link
				to="/admin/migration/jinischara"
				className={viewTabClass(onJinisChara)}
			>
				JinisChara
			</Link>
		</ViewTabs>
	);
}
