import { useSyncExternalStore } from "react";

import type {
	FeatureFlag,
	FeatureFlagValue,
} from "~/backend/contract/entities";
import { BaseStorage, observable } from "~/libs/base-storage";

/**
 * Флаги, известные клиенту: имя → флаг (текущее значение).
 * Мутации — только присваиванием нового Map.
 */
export class FeatureFlags extends BaseStorage {
	@observable
	accessor flags: ReadonlyMap<string, FeatureFlag> = new Map();

	/**
	 * Точечная подписка на значение одного флага: компонент
	 * перерисовывается только при изменении этого значения.
	 */
	useFlagValue = (name: string): FeatureFlagValue | undefined =>
		useSyncExternalStore(this.subscribe, () => this.flags.get(name)?.value);

	/**
	 * Для кого загружены флаги: undefined — ещё не загружали,
	 * null — гость, строка — email пользователя.
	 */
	loadedFor: string | null | undefined = undefined;
}
export const featureFlagStorage = new FeatureFlags();
