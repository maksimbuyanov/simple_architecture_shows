import { useEffect, useMemo, useRef, useState } from "react";

import type {
	AnalyticsEvent,
	AnalyticsUserSummary,
} from "~/backend/contract/entities";
import { showError } from "~/libs/notifications";

import {
	ACTION_SELECT_OPTIONS,
	ORDER_SELECT_OPTIONS,
} from "./events-browser-types";
import { queryAnalyticsEvents } from "./tasks/query-analytics-events";
import { useEventsFilters } from "./useEventsFilters";
import { buildEventsQuery } from "./utils/buildEventsQuery";
import { toBrowserEventViewModels } from "./utils/toBrowserEventViewModels";

const QUERY_DELAY_MS = 300;

/** Общий список событий с фильтрами; грузится, когда открыта вкладка «События» */
export const useEventsBrowser = (
	active: boolean,
	users: AnalyticsUserSummary[],
) => {
	const {
		filters,
		hasActiveFilters,
		userOptions,
		onChangeAction,
		onChangeUser,
		onChangeBrowserId,
		onChangeTabId,
		onChangeFromTime,
		onChangeToTime,
		onChangeOrder,
		onResetFilters,
	} = useEventsFilters(users);
	const [events, setEvents] = useState<AnalyticsEvent[]>([]);
	const [loading, setLoading] = useState(false);
	const requestRef = useRef(0);

	useEffect(() => {
		if (!active) {
			return;
		}
		const requestId = requestRef.current + 1;
		requestRef.current = requestId;
		setLoading(true);
		const timeout = setTimeout(() => {
			void queryAnalyticsEvents(buildEventsQuery(filters))
				.then((result) => {
					if (requestRef.current !== requestId) {
						return;
					}
					if (!result.ok) {
						showError("Не удалось загрузить события", result.error.message);
						return;
					}
					setEvents(result.data);
				})
				.finally(() => {
					if (requestRef.current === requestId) {
						setLoading(false);
					}
				});
		}, QUERY_DELAY_MS);
		return () => clearTimeout(timeout);
	}, [active, filters]);

	const eventViews = useMemo(() => toBrowserEventViewModels(events), [events]);

	return {
		action: filters.action,
		actionOptions: ACTION_SELECT_OPTIONS,
		onChangeAction,
		userId: filters.userId,
		userOptions,
		onChangeUser,
		browserId: filters.browserId,
		onChangeBrowserId,
		tabId: filters.tabId,
		onChangeTabId,
		fromTime: filters.fromTime,
		onChangeFromTime,
		toTime: filters.toTime,
		onChangeToTime,
		order: filters.order,
		orderOptions: ORDER_SELECT_OPTIONS,
		onChangeOrder,
		events: eventViews,
		loading,
		hasActiveFilters,
		onResetFilters,
		emptyText: hasActiveFilters
			? "Нет событий по выбранным фильтрам"
			: "Событий нет",
	};
};
