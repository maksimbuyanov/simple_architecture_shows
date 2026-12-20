import type { AnalyticsAction } from "~/libs/backend-client/types";
import { ACTION_LABELS } from "~/routes/analytics/utils/types";

import type { SelectOption } from "../utils/types";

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
