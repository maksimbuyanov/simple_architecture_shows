import { useNavigate } from "react-router";

import { logout } from "~/modules/auth/logic/tasks/logout";
import { authStorage } from "~/modules/auth/storages/session";

export const usePresenter = () => {
	const user = authStorage.useUser();
	const navigate = useNavigate();

	return {
		user,
		onLogout: async () => {
			await logout();
			navigate("/", { replace: true });
		},
	};
};
