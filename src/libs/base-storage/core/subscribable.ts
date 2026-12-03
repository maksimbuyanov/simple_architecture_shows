/**
 * Базовая подписка на изменения без привязки к фреймворку.
 * Наследник решает, когда вызывать emitChange.
 */
export abstract class Subscribable {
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
}
