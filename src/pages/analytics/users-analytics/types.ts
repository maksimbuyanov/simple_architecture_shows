import type { AnalyticsAction } from "~/backend/contract/entities";

export interface AnalyticsUserView {
	groupKey: string;
	label: string;
	eventCount: number;
	sessionCount: number;
	lastActivityAt: string;
}

export interface AnalyticsEventView {
	id: string;
	time: string;
	label: string;
	data: string;
	tab: string;
	/** Событие входит в пресет основных действий (подсвечивается в истории) */
	isMain: boolean;
}

export interface MainActionStat {
	action: AnalyticsAction;
	label: string;
	count: number;
}

/** Пункт списка фильтра по действиям */
export interface ActionOption {
	action: AnalyticsAction;
	label: string;
	count: number;
}

/** Готовый к отображению пункт-чекбокс фильтра по действиям */
export interface ActionFilterOption {
	action: AnalyticsAction;
	label: string;
	checked: boolean;
	onToggle: () => void;
}

/** Управление фильтрами истории действий */
export interface HistoryFilterControls {
	fromTime: string;
	toTime: string;
	actionOptions: ActionFilterOption[];
	hasActiveFilters: boolean;
	onChangeFromTime: (value: string) => void;
	onChangeToTime: (value: string) => void;
	onResetFilters: () => void;
}
