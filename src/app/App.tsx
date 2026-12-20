import { RouterProvider } from "react-router";

import { useFeatureFlags } from "../features/feature-flags/useFeatureFlags";
import { ServerMessageListener } from "../features/server-message-listener";
import { useRestoreSession } from "../features/session/useRestoreSession";
import { useUnauthorizedHandler } from "../features/session/useUnauthorizedHandler";
import { RootProvider } from "./providers/RootProvider";
import { router } from "./router";
import "./index.css";

export function App() {
	useUnauthorizedHandler();
	useFeatureFlags();
	useRestoreSession();

	return (
		<RootProvider>
			<ServerMessageListener />
			<RouterProvider router={router} />
		</RootProvider>
	);
}
