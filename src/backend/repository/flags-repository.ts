import type { FeatureFlagGroup, FeatureFlagValue } from "../contract/entities";
import { STORE_FLAGS, withStore } from "./database";

/**
 * Репозиторий значений фича-флагов — аналог таблицы flags в будущей БД.
 * Одна запись на флаг: name → значения по аудиториям.
 */

export interface FlagRecord {
	name: string;
	values: Record<FeatureFlagGroup, FeatureFlagValue>;
}

export async function getFlagRecord(name: string): Promise<FlagRecord | null> {
	const record = (await withStore(STORE_FLAGS, "readonly", (store) =>
		store.get(name),
	)) as FlagRecord | undefined;
	return record ?? null;
}

export async function putFlagRecord(record: FlagRecord): Promise<void> {
	await withStore(STORE_FLAGS, "readwrite", (store) => store.put(record));
}
