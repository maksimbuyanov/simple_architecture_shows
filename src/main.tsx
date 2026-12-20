import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./app/App";
import { configureAnalytics, reportUncaughtError } from "./libs/analytics";
import { registerServiceWorker } from "./libs/backend-client";
import { userStorage } from "./storages/user";

// Регистрируем «локальный backend» — Service Worker из public/sw.js.
registerServiceWorker();

// Аналитика должна знать пользователя с первого события.
configureAnalytics({ getUser: () => userStorage.user?.email ?? null });

const rootElement = document.getElementById("root");
if (!rootElement) {
	throw new Error("Root element not found");
}

createRoot(rootElement, {
	onUncaughtError: (error) => reportUncaughtError(error, "react"),
}).render(
	<StrictMode>
		<App />
	</StrictMode>,
);
