import { useSyncExternalStore } from "react";

import { Subscribable } from "../core/subscribable";

/* NOTE типизация конструктора наследника BaseStorage */
export type BaseStorageConstructor<
	T extends BaseStorage = BaseStorage,
	Args extends unknown[] = unknown[],
> = new (...args: Args) => T;

/** Подписка из core + React-хук поверх неё */
export abstract class BaseStorage extends Subscribable {
	protected createHook<T>(getSnapshot: () => T) {
		return () => useSyncExternalStore(this.subscribe, getSnapshot);
	}
}
