import { useCallback, useMemo, useState } from "react";

import type {
	AnalyticsAction,
	AnalyticsEvent,
} from "~/backend/contract/entities";

import type { ActionFilterOption, HistoryFilterControls } from "../utils/types";
import { collectActionOptions } from "./utils/collectActionOptions";
import { filterAnalyticsEvents } from "./utils/filterAnalyticsEvents";

/** Фильтры истории: диапазон времени и набор скрытых типов действий */
export const useHistoryFilters = (events: AnalyticsEvent[]) => {
	const [fromTime, setFromTime] = useState("");
	const [toTime, setToTime] = useState("");
	const [hiddenActions, setHiddenActions] = useState<Set<AnalyticsAction>>(
		() => new Set(),
	);

	const onChangeFromTime = useCallback((value: string) => {
		setFromTime(value);
	}, []);
	const onChangeToTime = useCallback((value: string) => {
		setToTime(value);
	}, []);
	const onToggleAction = useCallback((action: AnalyticsAction) => {
		setHiddenActions((current) => {
			const next = new Set(current);
			if (next.has(action)) {
				next.delete(action);
			} else {
				next.add(action);
			}
			return next;
		});
	}, []);
	const onResetFilters = useCallback(() => {
		setFromTime("");
		setToTime("");
		setHiddenActions(new Set());
	}, []);

	const baseOptions = useMemo(() => collectActionOptions(events), [events]);
	const actionOptions = useMemo<ActionFilterOption[]>(
		() =>
			baseOptions.map((option) => ({
				action: option.action,
				label: `${option.label} (${option.count})`,
				checked: !hiddenActions.has(option.action),
				onToggle: () => onToggleAction(option.action),
			})),
		[baseOptions, hiddenActions, onToggleAction],
	);
	const filteredEvents = useMemo(
		() =>
			filterAnalyticsEvents(events, {
				fromTime,
				toTime,
				hiddenActions,
			}),
		[events, fromTime, toTime, hiddenActions],
	);

	const controls: HistoryFilterControls = {
		fromTime,
		toTime,
		actionOptions,
		hasActiveFilters:
			fromTime !== "" || toTime !== "" || hiddenActions.size > 0,
		onChangeFromTime,
		onChangeToTime,
		onResetFilters,
	};

	return { ...controls, hiddenActions, filteredEvents };
};
