import { Link } from "react-router";

import { Button, Container, Group, Stack, Title } from "~/libs/ui";

import { AnalyticsDashboard } from "./analytics-dashboard";
import { AnalyticsUsersLoader } from "./analytics-users-loader";
import { EventsBrowser } from "./events-browser";
import { usePresenter } from "./logic/usePresenter";
import { NoAccess } from "./no-access";
import { UsersAnalytics } from "./users-analytics";

export function AnalyticsPage() {
	const { canView, mode, onShowUsers, onShowEvents } = usePresenter();

	if (!canView) {
		return <NoAccess />;
	}

	return (
		<Container size="lg" py="xl">
			<AnalyticsUsersLoader />
			<Stack gap="lg">
				<Group justify="space-between">
					<Title order={1}>Аналитика</Title>
					<Button component={Link} to="/" variant="subtle" size="sm">
						← К каталогу
					</Button>
				</Group>

				<AnalyticsDashboard />

				<Group gap="xs">
					<Button
						variant={mode === "users" ? "filled" : "default"}
						size="sm"
						onClick={onShowUsers}
					>
						Пользователи
					</Button>
					<Button
						variant={mode === "events" ? "filled" : "default"}
						size="sm"
						onClick={onShowEvents}
					>
						События
					</Button>
				</Group>

				{mode === "events" ? <EventsBrowser /> : <UsersAnalytics />}
			</Stack>
		</Container>
	);
}
