import { useNavigate } from "react-router";

import { userStorage } from "~/storages/user";

import { logout } from "./tasks/logout";

export const usePresenter = () => {
	const user = userStorage.useUser();
	const navigate = useNavigate();

	return {
		user,
		onLogout: async () => {
			await logout();
			navigate("/", { replace: true });
		},
	};
};
