import type {
	AnalyticsEventView,
	HistoryFilterControls,
	MainActionStat,
} from "../logic/types";

export interface UserHistoryProps {
	userLabel: string;
	loading: boolean;
	events: AnalyticsEventView[];
	stats: MainActionStat[];
	filters: HistoryFilterControls;
	emptyText: string;
	onBack: () => void;
}
