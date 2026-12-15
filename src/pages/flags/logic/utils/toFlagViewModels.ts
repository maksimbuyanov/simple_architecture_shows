import type { FeatureFlagSetting } from "~/backend/contract/entities";

import type { FlagViewModel } from "../types";

export function toFlagViewModels(draft: FeatureFlagSetting[]): FlagViewModel[] {
	return draft.map((flag) => ({
		name: flag.name,
		options: flag.options.map(String),
		values: {
			authenticated: String(flag.values.authenticated),
			guest: String(flag.values.guest),
		},
	}));
}
