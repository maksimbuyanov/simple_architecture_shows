import type {
	AnalyticsEventView,
	HistoryFilterControls,
	MainActionStat,
} from "../utils/types";

export interface UserHistoryProps {
	userLabel: string;
	loading: boolean;
	events: AnalyticsEventView[];
	stats: MainActionStat[];
	filters: HistoryFilterControls;
	emptyText: string;
	onBack: () => void;
}
