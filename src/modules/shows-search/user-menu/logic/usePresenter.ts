import { useCanEditFlags } from "~/logic/useCanEditFlags";
import { userStorage } from "~/storages/user";

import { logout } from "./tasks/logout";

export const usePresenter = () => {
	const user = userStorage.useUser();
	const canEditFlags = useCanEditFlags();

	return {
		user,
		canEditFlags,
		onLogout: async () => {
			await logout();
		},
	};
};
