import type {
	FeatureFlagGroup,
	FeatureFlagSetting,
} from "~/backend/contract/entities";

/**
 * Изменить значение флага в черновике настроек.
 * Неизвестное имя или значение игнорируется: select собирается из options.
 */
export const updateDraft = (
	draft: FeatureFlagSetting[],
	name: string,
	group: FeatureFlagGroup,
	rawValue: string,
): FeatureFlagSetting[] =>
	draft.map((flag) => {
		if (flag.name !== name) {
			return flag;
		}
		const value = flag.options.find((option) => String(option) === rawValue);
		if (value === undefined) {
			return flag;
		}
		return { ...flag, values: { ...flag.values, [group]: value } };
	});
