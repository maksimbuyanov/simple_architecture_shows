import { describe, expect, it, vi } from "vitest";

import { broadcastToClients, type SwClients } from "../broadcast";

describe("broadcastToClients", () => {
	it("шлёт сообщение каждому открытому клиенту", async () => {
		const first = { postMessage: vi.fn() };
		const second = { postMessage: vi.fn() };
		const clients = {
			matchAll: vi.fn().mockResolvedValue([first, second]),
		} as unknown as SwClients;

		await broadcastToClients(clients, {
			type: "featureFlag",
			name: "shows.cardStyle",
			value: "poster",
		});

		expect(clients.matchAll).toHaveBeenCalledWith({
			type: "window",
			includeUncontrolled: true,
		});
		expect(first.postMessage).toHaveBeenCalledWith({
			type: "featureFlag",
			name: "shows.cardStyle",
			value: "poster",
		});
		expect(second.postMessage).toHaveBeenCalledWith({
			type: "featureFlag",
			name: "shows.cardStyle",
			value: "poster",
		});
	});
});
