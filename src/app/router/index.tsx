import { createBrowserRouter } from "react-router";

import { AnalyticsPage } from "~/routes/analytics";
import { LoginPage } from "~/routes/auth";
import { FlagsPage } from "~/routes/flags";
import { ShowsSearchPage } from "~/routes/shows-search";

/**
 * Подпуть хостинга: "/simple_architecture_shows/" на GitHub Pages,
 * "/" в dev. Роутер должен знать префикс, иначе корневой маршрут не совпадёт.
 */
const baseUrl = import.meta.env.BASE_URL;
const basename = baseUrl === "/" ? undefined : baseUrl.replace(/\/$/, "");

export const router = createBrowserRouter(
	[
		{
			path: "/login",
			element: <LoginPage />,
		},
		{
			path: "/flags",
			element: <FlagsPage />,
		},
		{
			path: "/analytics",
			element: <AnalyticsPage />,
		},
		{
			path: "/",
			element: <ShowsSearchPage />,
		},
	],
	basename ? { basename } : undefined,
);
