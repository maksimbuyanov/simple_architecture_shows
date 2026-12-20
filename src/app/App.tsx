import { RouterProvider } from "react-router";

import { FeatureFlags } from "~/features/feature-flags";
import { ServerMessageListener } from "~/features/server-message-listener";

import { useRestoreSession } from "../logic/useRestoreSession";
import { useUnauthorizedHandler } from "../logic/useUnauthorizedHandler";
import { RootProvider } from "./providers/RootProvider";
import { router } from "./router";
import "./index.css";

export function App() {
	useUnauthorizedHandler();
	useRestoreSession();

	return (
		<RootProvider>
			<ServerMessageListener />
			<FeatureFlags />
			<RouterProvider router={router} />
		</RootProvider>
	);
}
