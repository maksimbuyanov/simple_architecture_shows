import { Link } from "react-router";

import {
	Button,
	Center,
	Container,
	Group,
	Loader,
	Stack,
	Text,
	Title,
} from "~/libs/ui";

import { AnalyticsDashboard } from "./analytics-dashboard";
import { UsersSection } from "./components/users-section";
import { EventsBrowser } from "./events-browser";
import { usePresenter } from "./logic/usePresenter";
import { NoAccess } from "./no-access";
import { UserHistory } from "./user-history";

export function AnalyticsPage() {
	const {
		canView,
		mode,
		onShowUsers,
		onShowEvents,
		loadingUsers,
		usersHistory,
		dashboard,
		eventsBrowser,
	} = usePresenter();

	if (!canView) {
		return <NoAccess />;
	}

	return (
		<Container size="lg" py="xl">
			<Stack gap="lg">
				<Group justify="space-between">
					<Title order={1}>Аналитика</Title>
					<Button component={Link} to="/" variant="subtle" size="sm">
						← К каталогу
					</Button>
				</Group>

				<AnalyticsDashboard loading={dashboard.loading} rows={dashboard.rows} />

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

				{mode === "events" ? (
					<EventsBrowser controls={eventsBrowser} />
				) : loadingUsers ? (
					<Center py="xl">
						<Loader />
					</Center>
				) : (
					<Stack gap="lg">
						<UsersSection
							title="Авторизованные"
							users={usersHistory.authenticatedUsers}
							emptyText="Пока нет авторизованных пользователей"
							onSelectUser={usersHistory.onSelectUser}
						/>
						<UsersSection
							title="Анонимные пользователи"
							users={usersHistory.anonymousUsers}
							emptyText="Пока нет анонимных пользователей"
							onSelectUser={usersHistory.onSelectUser}
						/>

						{usersHistory.selectedGroupKey && usersHistory.selectedUserLabel ? (
							<UserHistory
								userLabel={usersHistory.selectedUserLabel}
								loading={usersHistory.loadingEvents}
								events={usersHistory.eventViews}
								stats={usersHistory.stats}
								filters={usersHistory.historyFilters}
								emptyText={usersHistory.emptyHistoryText}
								onBack={usersHistory.onBack}
							/>
						) : (
							<Text size="sm" c="dimmed">
								Выберите пользователя, чтобы увидеть историю действий.
							</Text>
						)}
					</Stack>
				)}
			</Stack>
		</Container>
	);
}
