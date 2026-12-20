import { useIsAdmin } from "~/logic/useIsAdmin";
import { userStorage } from "~/storages/user";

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
