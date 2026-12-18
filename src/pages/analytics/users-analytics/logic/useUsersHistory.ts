import { useCallback, useMemo, useRef, useState } from "react";

import type {
	AnalyticsEvent,
	AnalyticsUserSummary,
} from "~/backend/contract/entities";
import { showError } from "~/libs/notifications";

import { loadAnalyticsEvents } from "./tasks/load-analytics-events";
import { useHistoryFilters } from "./useHistoryFilters";
import { formatUserLabel } from "./utils/formatUserLabel";
import { summarizeMainActions } from "./utils/summarizeMainActions";
import { toEventViewModels } from "./utils/toEventViewModels";
import { toUserViewModels } from "./utils/toUserViewModels";

/** Пользователи с аналитикой и история выбранного пользователя */
export const useUsersHistory = (users: AnalyticsUserSummary[]) => {
	const [selectedGroupKey, setSelectedGroupKey] = useState<string | null>(null);
	const [events, setEvents] = useState<AnalyticsEvent[]>([]);
	const [loadingEvents, setLoadingEvents] = useState(false);
	const requestRef = useRef(0);
	const historyFilters = useHistoryFilters(events);
	const resetFilters = historyFilters.onResetFilters;

	const onSelectUser = useCallback(
		async (groupKey: string) => {
			const requestId = requestRef.current + 1;
			requestRef.current = requestId;
			resetFilters();
			setSelectedGroupKey(groupKey);
			setEvents([]);
			setLoadingEvents(true);
			try {
				const result = await loadAnalyticsEvents(groupKey);
				if (requestRef.current !== requestId) {
					return;
				}
				if (!result.ok) {
					showError("Не удалось загрузить историю", result.error.message);
					return;
				}
				setEvents(result.data);
			} finally {
				if (requestRef.current === requestId) {
					setLoadingEvents(false);
				}
			}
		},
		[resetFilters],
	);

	const onBack = useCallback(() => {
		requestRef.current += 1;
		resetFilters();
		setSelectedGroupKey(null);
		setEvents([]);
		setLoadingEvents(false);
	}, [resetFilters]);

	const authenticatedUsers = useMemo(
		() =>
			toUserViewModels(users.filter((user) => user.kind === "authenticated")),
		[users],
	);
	const anonymousUsers = useMemo(
		() => toUserViewModels(users.filter((user) => user.kind === "anonymous")),
		[users],
	);
	const eventViews = useMemo(
		() => toEventViewModels(historyFilters.filteredEvents),
		[historyFilters.filteredEvents],
	);
	const stats = useMemo(() => summarizeMainActions(events), [events]);
	const selectedUser = useMemo(
		() => users.find((user) => user.groupKey === selectedGroupKey) ?? null,
		[users, selectedGroupKey],
	);

	return {
		authenticatedUsers,
		anonymousUsers,
		selectedGroupKey,
		selectedUserLabel: selectedUser ? formatUserLabel(selectedUser) : null,
		eventViews,
		loadingEvents,
		stats,
		historyFilters,
		emptyHistoryText: historyFilters.hasActiveFilters
			? "Нет событий по выбранным фильтрам"
			: "Событий нет",
		onSelectUser,
		onBack,
	};
};
