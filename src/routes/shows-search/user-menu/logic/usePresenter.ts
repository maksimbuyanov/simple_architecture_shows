import { useIsAdmin } from "~/logic/useIsAdmin";
import { userStorage } from "~/features/session";

import { logout } from "./tasks/logout";

export const usePresenter = () => {
	const user = userStorage.useUser();
	const isAdmin = useIsAdmin();

	return {
		user,
		isAdmin,
		onLogout: async () => {
			await logout();
		},
	};
};
