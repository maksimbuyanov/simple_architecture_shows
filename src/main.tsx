import "@mantine/core/styles.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./app/App";
import { RootProvider } from "./app/providers/RootProvider";

// Регистрируем «локальный backend» — Service Worker из public/sw.js
if ("serviceWorker" in navigator) {
	void navigator.serviceWorker.register("/sw.js", { type: "module" });
}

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
