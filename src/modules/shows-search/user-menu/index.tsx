import { Button, Group, Text } from "@mantine/core";
import { Link } from "react-router";

import { usePresenter } from "./logic/usePresenter";

export function UserMenu() {
	const { user, onLogout } = usePresenter();

	if (!user) {
		return (
			<Button component={Link} to="/login" variant="light" size="xs">
				Войти
			</Button>
		);
	}

	return (
		<Group gap="xs">
			<Text size="sm" c="dimmed">
				{user.email}
			</Text>
			<Button variant="subtle" size="xs" onClick={onLogout}>
				Выйти
			</Button>
		</Group>
	);
}
