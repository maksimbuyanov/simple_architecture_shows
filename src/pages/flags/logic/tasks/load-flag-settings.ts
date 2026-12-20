import { backendClient } from "~/libs/backend-client";
import type {
	FeatureFlagSetting,
	BackendResult,
} from "~/libs/backend-client/types";

/** Настройки флагов для админки: опции и значения по аудиториям */
export const loadFlagSettings = (): Promise<
	BackendResult<FeatureFlagSetting[]>
> => backendClient.getFlagSettings();
