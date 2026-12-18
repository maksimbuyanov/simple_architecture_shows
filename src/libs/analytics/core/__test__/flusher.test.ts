import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createEventBuffer } from "../event-buffer";
import { createFlusher, type SendOutcome } from "../flusher";

beforeEach(() => {
	vi.useFakeTimers();
});

afterEach(() => {
	vi.useRealTimers();
});

describe("createFlusher", () => {
	it("отправляет накопленную пачку по таймеру и очищает буфер", async () => {
		const buffer = createEventBuffer<number>(10);
		const send = vi.fn(async () => "ok" as const);
		const flusher = createFlusher({ buffer, send, intervalMs: 3000 });
		buffer.push(1);
		buffer.push(2);

		flusher.start();
		await vi.advanceTimersByTimeAsync(3000);

		expect(send).toHaveBeenCalledWith([1, 2]);
		expect(buffer.size()).toBe(0);
		flusher.stop();
	});

	it("не вызывает отправку для пустого буфера", async () => {
		const buffer = createEventBuffer<number>(10);
		const send = vi.fn(async () => "ok" as const);
		const flusher = createFlusher({ buffer, send, intervalMs: 1000 });

		flusher.start();
		await vi.advanceTimersByTimeAsync(3000);

		expect(send).not.toHaveBeenCalled();
		flusher.stop();
	});

	it("при временной ошибке оставляет события и повторяет на следующем тике", async () => {
		const buffer = createEventBuffer<number>(10);
		let outcome: SendOutcome = "retry";
		const send = vi.fn(async () => outcome);
		const flusher = createFlusher({ buffer, send, intervalMs: 1000 });
		buffer.push(1);

		flusher.start();
		await vi.advanceTimersByTimeAsync(1000);
		expect(buffer.size()).toBe(1);

		outcome = "ok";
		await vi.advanceTimersByTimeAsync(1000);
		expect(buffer.size()).toBe(0);
		flusher.stop();
	});

	it("при постоянной ошибке drop отбрасывает пачку, чтобы не блокировать отправку", async () => {
		const buffer = createEventBuffer<number>(10);
		const send = vi.fn(async () => "drop" as const);
		const flusher = createFlusher({ buffer, send, intervalMs: 1000 });
		buffer.push(1);

		flusher.start();
		await vi.advanceTimersByTimeAsync(1000);

		expect(buffer.size()).toBe(0);
		flusher.stop();
	});

	it("не запускает параллельную отправку, пока предыдущая в полёте", async () => {
		const buffer = createEventBuffer<number>(10);
		let resolveSend: (outcome: SendOutcome) => void = () => undefined;
		const send = vi.fn(
			() =>
				new Promise<SendOutcome>((resolve) => {
					resolveSend = resolve;
				}),
		);
		const flusher = createFlusher({ buffer, send, intervalMs: 1000 });
		buffer.push(1);

		flusher.start();
		await vi.advanceTimersByTimeAsync(1000);
		await vi.advanceTimersByTimeAsync(1000);

		expect(send).toHaveBeenCalledTimes(1);

		resolveSend("ok");
		flusher.stop();
	});
});
