import { useCallback, useEffect, useState } from "react";

import type {
	FeatureFlagGroup,
	FeatureFlagSetting,
} from "~/backend/contract/entities";
import { track } from "~/libs/analytics";
import { showError, showSuccess } from "~/libs/notifications";
import { useCanEditFlags } from "~/logic/useCanEditFlags";
import { usePageView } from "~/logic/usePageView";
import { fakeWaiter } from "~/utils/fakeWaiter";

import { loadFlagSettings } from "./tasks/load-flag-settings";
import { saveFlagSettings } from "./tasks/save-flag-settings";
import { updateDraft } from "./tasks/update-draft";
import { FLAG_GROUPS } from "./types";
import { cloneSettings } from "./utils/cloneSettings";
import { collectChanges } from "./utils/collectChanges";
import { formatSaveFailures } from "./utils/formatSaveFailures";
import { toFlagViewModels } from "./utils/toFlagViewModels";

export const usePresenter = () => {
	usePageView("/flags", "Фича-флаги");
	const canManage = useCanEditFlags();
	const [settings, setSettings] = useState<FeatureFlagSetting[]>([]);
	const [draft, setDraft] = useState<FeatureFlagSetting[]>([]);
	const [loading, setLoading] = useState(false);
	const [saving, setSaving] = useState(false);

	const load = useCallback(async (showLoader = true, delay = 500) => {
		if (showLoader) {
			setLoading(true);
		}
		try {
			const result = await fakeWaiter(loadFlagSettings(), delay);
			if (!result.ok) {
				showError(
					"Не удалось загрузить настройки флагов",
					result.error.message,
				);
				return;
			}
			setSettings(result.data);
			setDraft(cloneSettings(result.data));
		} finally {
			if (showLoader) {
				setLoading(false);
			}
		}
	}, []);

	useEffect(() => {
		if (!canManage) {
			setSettings([]);
			setDraft([]);
			return;
		}
		void load();
	}, [canManage, load]);

	const onChangeFlag = (
		name: string,
		group: FeatureFlagGroup,
		rawValue: string | null,
	) => {
		if (rawValue === null) {
			return;
		}
		track("flagChanged", { name, group, value: rawValue });
		setDraft((current) => updateDraft(current, name, group, rawValue));
	};

	const onSave = async () => {
		if (saving) {
			return;
		}
		const changes = collectChanges(draft, settings);
		if (changes.length === 0) {
			return;
		}
		setSaving(true);
		try {
			const result = await fakeWaiter(saveFlagSettings(changes), 500);
			if (!result.ok) {
				showError(
					"Не удалось сохранить флаги",
					formatSaveFailures(result.failed),
				);
			} else {
				showSuccess("Флаги сохранены");
			}
			await load(false, 0);
		} finally {
			setSaving(false);
		}
	};
	const onReset = () => {
		if (saving) {
			return;
		}
		track("flagsReset");
		setDraft(cloneSettings(settings));
	};
	const changes = collectChanges(draft, settings);
	const flags = toFlagViewModels(draft);

	return {
		canManage,
		groups: FLAG_GROUPS,
		flags,
		loading,
		saving,
		isDirty: changes.length > 0,
		onChangeFlag,
		onSave,
		onReset,
	};
};
