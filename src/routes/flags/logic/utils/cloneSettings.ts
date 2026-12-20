import type { FeatureFlagSetting } from "~/libs/backend-client/types";

export function cloneSettings(
	settings: FeatureFlagSetting[],
): FeatureFlagSetting[] {
	return settings.map((setting) => ({
		...setting,
		values: { ...setting.values },
	}));
}
