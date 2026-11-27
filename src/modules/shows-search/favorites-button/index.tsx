import { Button } from "@mantine/core";

import { FavoritesList } from "./favorites-list";
import { usePresenter } from "./logic/usePresenter";

export function FavoritesButton() {
	const { label, opened, loading, onOpen, onClose } = usePresenter();

	return (
		<>
			<Button variant="light" color="yellow" onClick={onOpen}>
				★ {label}
			</Button>
			<FavoritesList opened={opened} onClose={onClose} loading={loading} />
		</>
	);
}
