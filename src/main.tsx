import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router";
import "@mantine/core/styles.css";
import { RootProvider } from "~/app/providers/RootProvider";
import { router } from "~/app/router";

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
