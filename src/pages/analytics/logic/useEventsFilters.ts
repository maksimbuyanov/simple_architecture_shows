import { useCallback, useMemo, useState } from "react";

import type { AnalyticsUserSummary } from "~/backend/contract/entities";

import type { EventsFilterState, SelectOption } from "./events-browser-types";

const DEFAULT_FILTERS: EventsFilterState = {
	action: "",
	userId: "",
	browserId: "",
	tabId: "",
	fromTime: "",
	toTime: "",
	order: "desc",
};

/** Состояние и обработчики фильтров страницы просмотра событий */
export const useEventsFilters = (users: AnalyticsUserSummary[]) => {
	const [filters, setFilters] = useState<EventsFilterState>(DEFAULT_FILTERS);

	const update = useCallback(
		<K extends keyof EventsFilterState>(
			key: K,
			value: EventsFilterState[K],
		) => {
			setFilters((current) => ({ ...current, [key]: value }));
		},
		[],
	);

	const onChangeAction = useCallback(
		(value: string | null) => update("action", value ?? ""),
		[update],
	);
	const onChangeUser = useCallback(
		(value: string | null) => update("userId", value ?? ""),
		[update],
	);
	const onChangeBrowserId = useCallback(
		(value: string) => update("browserId", value),
		[update],
	);
	const onChangeTabId = useCallback(
		(value: string) => update("tabId", value),
		[update],
	);
	const onChangeFromTime = useCallback(
		(value: string) => update("fromTime", value),
		[update],
	);
	const onChangeToTime = useCallback(
		(value: string) => update("toTime", value),
		[update],
	);
	const onChangeOrder = useCallback(
		(value: string | null) => update("order", value === "asc" ? "asc" : "desc"),
		[update],
	);
	const onResetFilters = useCallback(() => {
		setFilters(DEFAULT_FILTERS);
	}, []);

	const userOptions = useMemo<SelectOption[]>(() => {
		const emails = users
			.filter((user) => user.kind === "authenticated" && user.email)
			.map((user) => user.email as string);
		const unique = [...new Set(emails)].sort((a, b) => a.localeCompare(b));
		return [
			{ value: "", label: "Все пользователи" },
			...unique.map((email) => ({ value: email, label: email })),
		];
	}, [users]);

	const hasActiveFilters =
		filters.action !== "" ||
		filters.userId !== "" ||
		filters.browserId.trim() !== "" ||
		filters.tabId.trim() !== "" ||
		filters.fromTime !== "" ||
		filters.toTime !== "" ||
		filters.order !== "desc";

	return {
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
	};
};
