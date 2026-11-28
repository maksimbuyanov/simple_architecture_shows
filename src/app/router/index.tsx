import { createBrowserRouter } from "react-router";

import { LoginPage } from "~/modules/auth";
import { ShowsSearchPage } from "~/modules/shows-search";

export const router = createBrowserRouter([
	{
		path: "/login",
		element: <LoginPage />,
	},
	{
		path: "/",
		element: <ShowsSearchPage />,
	},
]);
