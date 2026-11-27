import { useSyncExternalStore } from "react";

/* NOTE типизация конструктора наследника ListenerSyncExternalStorage */
export type ListenerConstructor<
	T extends ListenerSyncExternalStorage = ListenerSyncExternalStorage,
	Args extends unknown[] = unknown[],
> = new (...args: Args) => T;

export abstract class ListenerSyncExternalStorage {
	private listeners = new Set<() => void>();

	public emitChange = () => {
		// копируем набор: listener может под-/отписаться прямо во время вызова
		for (const listener of [...this.listeners]) {
			listener();
		}
	};

	public subscribe = (listener: () => void) => {
		if (this.listeners.size === 0) {
			this.onAddFirstSubscriber();
		}

		this.listeners.add(listener);
		return () => {
			this.listeners.delete(listener);
			if (this.listeners.size === 0) {
				this.onDeleteLastSubscriber();
			}
		};
	};

	onDeleteLastSubscriber() {}

	onAddFirstSubscriber() {}

	protected createHook<T>(getSnapshot: () => T) {
		return () => useSyncExternalStore(this.subscribe, getSnapshot);
	}
}
