/** Доступ к буферу, нужный флашеру */
export interface SnapshotBuffer<T> {
	snapshot(): T[];
	remove(events: T[]): void;
}

/**
 * Итог отправки:
 * - ok — пачка доставлена;
 * - retry — временная ошибка, повторим на следующем тике;
 * - drop — постоянная ошибка (например, BAD_REQUEST), пачку нужно отбросить,
 *   чтобы она не блокировала отправку следующих.
 */
export type SendOutcome = "ok" | "retry" | "drop";

export type SendBatch<T> = (events: T[]) => Promise<SendOutcome>;

export interface Flusher {
	flush(): Promise<void>;
	start(): void;
	stop(): void;
}

/**
 * Раз в `intervalMs` отправляет накопленную пачку. При временной ошибке
 * события остаются в буфере до следующего тика.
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
			const outcome = await send(batch);
			if (outcome !== "retry") {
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
