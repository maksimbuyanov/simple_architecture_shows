import { createBrowserRouter } from "react-router";
import { ShowsSearchPage } from "../../modules/shows-search/ShowsSearchPage";

export const router = createBrowserRouter([
	{
		path: "/",
		element: <ShowsSearchPage />,
	},
]);
