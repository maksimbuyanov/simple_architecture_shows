import { RouterProvider } from "react-router";

import { usePresenter } from "./logic/usePresenter";
import { router } from "./router";
import { ServerMessageListener } from "./server-message-listener";

export function App() {
	usePresenter();

	return (
		<>
			<ServerMessageListener />
			<RouterProvider router={router} />
		</>
	);
}
