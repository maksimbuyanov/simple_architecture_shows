import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router";
import "@mantine/core/styles.css";
import { RootProvider } from "~/app/providers/RootProvider";
import { router } from "~/app/router";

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
			<RouterProvider router={router} />
		</RootProvider>
	</StrictMode>,
);
