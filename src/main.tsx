import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./app/App";
import { RootProvider } from "./app/providers/RootProvider";
import "./index.css";
import { registerServiceWorker } from "./libs/backend-client";

// Регистрируем «локальный backend» — Service Worker из public/sw.js.
registerServiceWorker();

const rootElement = document.getElementById("root");
if (!rootElement) {
	throw new Error("Root element not found");
}

createRoot(rootElement).render(
	<StrictMode>
		<RootProvider>
			<App />
		</RootProvider>
	</StrictMode>,
);
