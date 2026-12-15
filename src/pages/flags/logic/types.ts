import type { FeatureFlagGroup } from "~/backend/contract/entities";

export interface FlagGroupColumn {
	group: FeatureFlagGroup;
	label: string;
}

export const FLAG_GROUPS: readonly FlagGroupColumn[] = [
	{ group: "authenticated", label: "Авторизованные" },
	{ group: "guest", label: "Гости" },
];

export interface FlagViewModel {
	name: string;
	options: string[];
	values: Record<FeatureFlagGroup, string>;
}
