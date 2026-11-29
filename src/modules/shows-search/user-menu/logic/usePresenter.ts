import { userStorage } from "~/storages/user";

import { logout } from "./tasks/logout";

export const usePresenter = () => {
	const user = userStorage.useUser();

	return {
		user,
		onLogout: async () => {
			await logout();
		},
	};
};
