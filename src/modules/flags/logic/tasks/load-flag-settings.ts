import type { FeatureFlagSetting } from "~/backend/contract/entities";
import { type BackendResult, backendClient } from "~/libs/backend-client";

/** Настройки флагов для админки: опции и значения по аудиториям */
export const loadFlagSettings = (): Promise<
	BackendResult<FeatureFlagSetting[]>
> => backendClient.getFlagSettings();
