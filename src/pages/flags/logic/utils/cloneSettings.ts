import type { FeatureFlagSetting } from "~/backend/contract/entities";

export function cloneSettings(
	settings: FeatureFlagSetting[],
): FeatureFlagSetting[] {
	return settings.map((setting) => ({
		...setting,
		values: { ...setting.values },
	}));
}
