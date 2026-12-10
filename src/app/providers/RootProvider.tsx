import type { ReactNode } from "react";

import { NotificationsHost } from "~/libs/notifications";
import { UiProvider } from "~/libs/ui";

export function RootProvider({ children }: { children: ReactNode }) {
	return (
		<UiProvider>
			<NotificationsHost />
			{children}
		</UiProvider>
	);
}
