import { notifications } from "@mantine/notifications";
import { useEffect } from "react";
import { RouterProvider } from "react-router";

import { changeSearchQuery } from "../modules/shows-search/logic/tasks/change-search-query";
import { getAllFavorite } from "../modules/shows-search/logic/tasks/get-all-favorite";
import { router } from "./router";

export function App() {
	useEffect(() => {
		// Первичные загрузки на входе в приложение
		void getAllFavorite();
		void changeSearchQuery("").then((result) => {
			if (!result.ok) {
				notifications.show({
					color: "red",
					title: "Не удалось загрузить фильмы",
					message: result.error,
				});
			}
		});
	}, []);

	return <RouterProvider router={router} />;
}
