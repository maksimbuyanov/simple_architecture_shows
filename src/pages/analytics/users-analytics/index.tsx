import { Center, Loader, Stack, Text } from "~/libs/ui";

import { UsersSection } from "./components/users-section";
import { usePresenter } from "./logic/usePresenter";
import { UserHistory } from "./user-history";

export function UsersAnalytics() {
	const {
		loadingUsers,
		authenticatedUsers,
		anonymousUsers,
		selectedGroupKey,
		selectedUserLabel,
		eventViews,
		loadingEvents,
		stats,
		historyFilters,
		emptyHistoryText,
		onSelectUser,
		onBack,
	} = usePresenter();

	if (loadingUsers) {
		return (
			<Center py="xl">
				<Loader />
			</Center>
		);
	}

	return (
		<Stack gap="lg">
			<UsersSection
				title="Авторизованные"
				users={authenticatedUsers}
				emptyText="Пока нет авторизованных пользователей"
				onSelectUser={onSelectUser}
			/>
			<UsersSection
				title="Анонимные пользователи"
				users={anonymousUsers}
				emptyText="Пока нет анонимных пользователей"
				onSelectUser={onSelectUser}
			/>

			{selectedGroupKey && selectedUserLabel ? (
				<UserHistory
					userLabel={selectedUserLabel}
					loading={loadingEvents}
					events={eventViews}
					stats={stats}
					filters={historyFilters}
					emptyText={emptyHistoryText}
					onBack={onBack}
				/>
			) : (
				<Text size="sm" c="dimmed">
					Выберите пользователя, чтобы увидеть историю действий.
				</Text>
			)}
		</Stack>
	);
}
