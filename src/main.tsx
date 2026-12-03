import "@mantine/core/styles.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./app/App";
import { RootProvider } from "./app/providers/RootProvider";

// Регистрируем «локальный backend» — Service Worker из public/sw.js.
// BASE_URL учитывает подпуть хостинга (GitHub Pages), в dev это просто "/".
if ("serviceWorker" in navigator) {
	void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, {
		type: "module",
	});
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
