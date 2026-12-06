import type { FeatureFlag } from "~/backend/contract/entities";
import { BaseStorage } from "~/libs/base-storage";
import { observable } from "~/shared/decorators/observable";

/**
 * Флаги, известные клиенту: имя → флаг (текущее значение).
 * Мутации — только присваиванием нового Map.
 */
export class FeatureFlags extends BaseStorage {
	@observable
	accessor flags: ReadonlyMap<string, FeatureFlag> = new Map();
	useFlags = this.createHook(() => this.flags);

	/**
	 * Для кого загружены флаги: undefined — ещё не загружали,
	 * null — гость, строка — email пользователя.
	 */
	loadedFor: string | null | undefined = undefined;
}
export const featureFlagStorage = new FeatureFlags();
