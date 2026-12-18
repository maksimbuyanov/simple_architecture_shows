/** Очередь событий в памяти: новые события вытесняют самые старые */
export interface EventBuffer<T> {
	push(event: T): void;
	snapshot(): T[];
	remove(events: T[]): void;
	size(): number;
}

export function createEventBuffer<T>(limit: number): EventBuffer<T> {
	const items: T[] = [];

	return {
		push(event: T): void {
			items.push(event);
			const overflow = items.length - limit;
			if (overflow > 0) {
				items.splice(0, overflow);
			}
		},
		snapshot(): T[] {
			return [...items];
		},
		remove(sent: T[]): void {
			const sentSet = new Set(sent);
			for (let index = items.length - 1; index >= 0; index -= 1) {
				if (sentSet.has(items[index])) {
					items.splice(index, 1);
				}
			}
		},
		size(): number {
			return items.length;
		},
	};
}
