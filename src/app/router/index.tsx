import { createBrowserRouter } from "react-router";

import { ShowsSearchPage } from "~/modules/shows-search";

export const router = createBrowserRouter([
	{
		path: "/",
		element: <ShowsSearchPage />,
	},
]);
