import { Button } from "@mantine/core";
import { Link } from "react-router";

import { FavoritesList } from "./favorites-list";
import { usePresenter } from "./logic/usePresenter";

export function FavoritesButton() {
	const { canManageFavorites, label, opened, loading, onOpen, onClose } =
		usePresenter();

	if (!canManageFavorites) {
		return (
			<Button component={Link} to="/login" variant="light" color="yellow">
				★ Избранное
			</Button>
		);
	}

	return (
		<>
			<Button variant="light" color="yellow" onClick={onOpen}>
				★ {label}
			</Button>
			<FavoritesList opened={opened} onClose={onClose} loading={loading} />
		</>
	);
}
