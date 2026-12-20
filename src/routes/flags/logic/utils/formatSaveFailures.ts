import type { FeatureFlagGroup } from "~/libs/backend-client/types";

import type { SaveFlagSettingsFailure } from "../tasks/save-flag-settings";
import { FLAG_GROUPS } from "../types";

function getGroupLabel(group: FeatureFlagGroup): string {
	return FLAG_GROUPS.find((column) => column.group === group)?.label ?? group;
}

export function formatSaveFailures(failed: SaveFlagSettingsFailure[]): string {
	return failed
		.map(
			({ change, error }) =>
				`${change.name} (${getGroupLabel(change.group)}): ${error.message}`,
		)
		.join("; ");
}
