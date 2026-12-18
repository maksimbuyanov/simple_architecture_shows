import type {
	FeatureFlagGroup,
	FeatureFlagValue,
} from "~/backend/contract/entities";
import { track } from "~/libs/analytics";
import { backendClient } from "~/libs/backend-client";

export interface FlagChange {
	name: string;
	group: FeatureFlagGroup;
	value: FeatureFlagValue;
}

export interface SaveFlagSettingsFailure {
	change: FlagChange;
	error: Error;
}

export interface SaveFlagSettingsResult {
	ok: boolean;
	failed: SaveFlagSettingsFailure[];
}

/**
 * Сохранить изменённые значения по очереди.
 * Ошибка одного флага не мешает сохранить остальные; список неудачных
 * возвращается, чтобы презентер показал, какой флаг не удалось изменить.
 */
export const saveFlagSettings = async (
	changes: FlagChange[],
): Promise<SaveFlagSettingsResult> => {
	const failed: SaveFlagSettingsFailure[] = [];

	for (const change of changes) {
		const result = await backendClient.setFlag(change);
		if (!result.ok) {
			failed.push({ change, error: result.error });
		}
	}

	if (failed.length === 0 && changes.length > 0) {
		track("flagsSaved", { changedCount: changes.length });
	}
	return { ok: failed.length === 0, failed };
};
