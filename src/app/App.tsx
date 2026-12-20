import { RouterProvider } from "react-router";

import { useRestoreSession } from "../features/session/useRestoreSession";
import { useUnauthorizedHandler } from "../features/session/useUnauthorizedHandler";
import { useFeatureFlags } from "../features/feature-flags/useFeatureFlags";
import { router } from "./router";
import { ServerMessageListener } from "../features/server-message-listener";

export function App() {
	useUnauthorizedHandler();
	useFeatureFlags();
	useRestoreSession();

	return (
		<>
			<ServerMessageListener />
			<RouterProvider router={router} />
		</>
	);
}
