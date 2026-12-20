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

export interface AnalyticsBrowserEventView {
	id: string;
	time: string;
	label: string;
	isMain: boolean;
	user: string;
	browser: string;
	tab: string;
	data: string;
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
