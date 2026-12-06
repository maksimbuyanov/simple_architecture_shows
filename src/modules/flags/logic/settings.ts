import type {
	FeatureFlagGroup,
	FeatureFlagSetting,
} from "~/backend/contract/entities";

import type {
	FlagChange,
	SaveFlagSettingsFailure,
} from "./tasks/save-flag-settings";
import { FLAG_GROUPS, type FlagViewModel } from "./types";

export function cloneSettings(
	settings: FeatureFlagSetting[],
): FeatureFlagSetting[] {
	return settings.map((setting) => ({
		...setting,
		values: { ...setting.values },
	}));
}

export function updateDraft(
	draft: FeatureFlagSetting[],
	name: string,
	group: FeatureFlagGroup,
	rawValue: string,
): FeatureFlagSetting[] {
	return draft.map((flag) => {
		if (flag.name !== name) {
			return flag;
		}
		const value = flag.options.find((option) => String(option) === rawValue);
		if (value === undefined) {
			return flag;
		}
		return { ...flag, values: { ...flag.values, [group]: value } };
	});
}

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

export function groupLabel(group: FeatureFlagGroup): string {
	return FLAG_GROUPS.find((column) => column.group === group)?.label ?? group;
}

export function formatSaveFailures(failed: SaveFlagSettingsFailure[]): string {
	return failed
		.map(
			({ change, error }) =>
				`${change.name} (${groupLabel(change.group)}): ${error.message}`,
		)
		.join("; ");
}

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
