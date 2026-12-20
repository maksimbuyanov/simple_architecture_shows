import { describe, expect, it } from "vitest";

import { createEventBuffer } from "../event-buffer";

describe("createEventBuffer", () => {
	it("хранит события до лимита", () => {
		const buffer = createEventBuffer<number>(3);
		buffer.push(1);
		buffer.push(2);
		buffer.push(3);

		expect(buffer.size()).toBe(3);
		expect(buffer.snapshot()).toEqual([1, 2, 3]);
	});

	it("вытесняет самые старые события при переполнении", () => {
		const buffer = createEventBuffer<number>(2);
		buffer.push(1);
		buffer.push(2);
		buffer.push(3);

		expect(buffer.snapshot()).toEqual([2, 3]);
	});

	it("remove убирает только отправленные события", () => {
		const buffer = createEventBuffer<number>(10);
		buffer.push(1);
		buffer.push(2);
		buffer.push(3);

		buffer.remove([1, 3]);

		expect(buffer.snapshot()).toEqual([2]);
		expect(buffer.size()).toBe(1);
	});
});
