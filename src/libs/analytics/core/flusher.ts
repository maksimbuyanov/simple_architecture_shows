/** Доступ к буферу, нужный флашеру */
export interface SnapshotBuffer<T> {
	snapshot(): T[];
	remove(events: T[]): void;
}

export type SendBatch<T> = (events: T[]) => Promise<boolean>;

export interface Flusher {
	flush(): Promise<void>;
	start(): void;
	stop(): void;
}

/**
 * Раз в `intervalMs` отправляет накопленную пачку. Неотправленные события
 * остаются в буфере до следующего тика.
 */
export function createFlusher<T>(options: {
	buffer: SnapshotBuffer<T>;
	send: SendBatch<T>;
	intervalMs: number;
}): Flusher {
	const { buffer, send, intervalMs } = options;
	let timer: ReturnType<typeof setInterval> | null = null;
	let inFlight = false;

	async function flush(): Promise<void> {
		if (inFlight) {
			return;
		}
		const batch = buffer.snapshot();
		if (batch.length === 0) {
			return;
		}
		inFlight = true;
		try {
			const ok = await send(batch);
			if (ok) {
				buffer.remove(batch);
			}
		} catch {
			// ошибка отправки — события останутся в буфере до следующего тика
		} finally {
			inFlight = false;
		}
	}

	function start(): void {
		if (timer !== null) {
			return;
		}
		timer = setInterval(() => {
			void flush();
		}, intervalMs);
	}

	function stop(): void {
		if (timer !== null) {
			clearInterval(timer);
			timer = null;
		}
	}

	return { flush, start, stop };
}
