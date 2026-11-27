import { notifications } from "@mantine/notifications";
import { useState, useSyncExternalStore } from "react";

import { favoriteStorage } from "~/modules/shows-search/storages/favorites";

import { getFavoritesList } from "./tasks/get-favorites-list";

export const usePresenter = () => {
	const [opened, setOpened] = useState(false);
	const [loading, setLoading] = useState(false);
	const count = useSyncExternalStore(
		favoriteStorage.subscribe,
		() => favoriteStorage.count,
	);

	return {
		label: `Избранное · ${count}`,
		opened,
		loading,
		onOpen: () => {
			setOpened(true);
			setLoading(true);
			void getFavoritesList()
				.then((result) => {
					if (result.ok) {
						return;
					}
					notifications.show({
						color: "red",
						title: "Не удалось загрузить список «Избранное»",
						message: result.error,
					});
				})
				.finally(() => setLoading(false));
		},
		onClose: () => setOpened(false),
	};
};
