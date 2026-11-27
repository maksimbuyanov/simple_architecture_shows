import { RouterProvider } from "react-router";

import { usePresenter } from "./logic/usePresenter";
import { router } from "./router";

export function App() {
	usePresenter();

	return <RouterProvider router={router} />;
}
