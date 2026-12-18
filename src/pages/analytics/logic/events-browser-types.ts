import type { AnalyticsAction } from "~/backend/contract/entities";

import type { AnalyticsBrowserEventView } from "./types";
import { ACTION_LABELS } from "./types";

export interface SelectOption {
	value: string;
	label: string;
}

export interface EventsFilterState {
	action: string;
	userId: string;
	browserId: string;
	tabId: string;
	fromTime: string;
	toTime: string;
	order: "asc" | "desc";
}

export interface EventsBrowserControls {
	action: string;
	actionOptions: readonly SelectOption[];
	onChangeAction: (value: string | null) => void;
	userId: string;
	userOptions: readonly SelectOption[];
	onChangeUser: (value: string | null) => void;
	browserId: string;
	onChangeBrowserId: (value: string) => void;
	tabId: string;
	onChangeTabId: (value: string) => void;
	fromTime: string;
	onChangeFromTime: (value: string) => void;
	toTime: string;
	onChangeToTime: (value: string) => void;
	order: string;
	orderOptions: readonly SelectOption[];
	onChangeOrder: (value: string | null) => void;
	events: AnalyticsBrowserEventView[];
	loading: boolean;
	hasActiveFilters: boolean;
	onResetFilters: () => void;
	emptyText: string;
}

const actionEntries = Object.entries(ACTION_LABELS) as [
	AnalyticsAction,
	string,
][];

export const ACTION_SELECT_OPTIONS: readonly SelectOption[] = [
	{ value: "", label: "Все действия" },
	...actionEntries
		.map(([action, label]) => ({ value: action, label }))
		.sort((a, b) => a.label.localeCompare(b.label, "ru")),
];

export const ORDER_SELECT_OPTIONS: readonly SelectOption[] = [
	{ value: "desc", label: "Сначала новые" },
	{ value: "asc", label: "Сначала старые" },
];
