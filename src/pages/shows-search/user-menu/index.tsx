import { Link } from "react-router";

import { Button, Group, Text } from "~/libs/ui";

import { usePresenter } from "./logic/usePresenter";

export function UserMenu() {
	const { user, canEditFlags, onLogout } = usePresenter();

	if (!user) {
		return (
			<Button component={Link} to="/login" variant="light" size="xs">
				Войти
			</Button>
		);
	}

	return (
		<Group gap="xs">
			{canEditFlags && (
				<Button component={Link} to="/flags" variant="subtle" size="xs">
					Флаги
				</Button>
			)}
			<Text size="sm" c="dimmed">
				{user.email}
			</Text>
			<Button variant="subtle" size="xs" onClick={onLogout}>
				Выйти
			</Button>
		</Group>
	);
}
