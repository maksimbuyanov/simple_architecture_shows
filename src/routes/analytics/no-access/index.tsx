import { Link } from "react-router";

import { Alert, Button, Center, Stack } from "~/libs/ui";

export function NoAccess() {
	return (
		<Center mih="60vh" px="md">
			<Stack align="center" gap="md">
				<Alert color="red" title="Нет доступа">
					Просматривать аналитику может только administra@tor.ru. Войдите под
					этим email.
				</Alert>
				<Button component={Link} to="/" variant="default">
					← К каталогу
				</Button>
			</Stack>
		</Center>
	);
}
