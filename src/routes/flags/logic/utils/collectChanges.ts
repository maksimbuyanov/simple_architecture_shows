import type { FeatureFlagSetting } from "~/libs/backend-client/types";

import type { FlagChange } from "../tasks/save-flag-settings";
import { FLAG_GROUPS } from "../types";

export function collectChanges(
	draft: FeatureFlagSetting[],
	settings: FeatureFlagSetting[],
): FlagChange[] {
	const changes: FlagChange[] = [];

	for (const draftFlag of draft) {
		const saved = settings.find((item) => item.name === draftFlag.name);
		if (!saved) {
			continue;
		}

		for (const { group } of FLAG_GROUPS) {
			if (String(draftFlag.values[group]) !== String(saved.values[group])) {
				changes.push({
					name: draftFlag.name,
					group,
					value: draftFlag.values[group],
				});
			}
		}
	}

	return changes;
}
