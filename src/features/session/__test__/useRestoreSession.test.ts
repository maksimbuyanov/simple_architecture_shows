// @vitest-environment jsdom
import { renderHook, waitFor } from "@testing-library/react";
import { StrictMode } from "react";
import { describe, expect, it, vi } from "vitest";

import { confirmAnalyticsIdentity } from "~/libs/analytics";

import { restoreSession } from "../tasks/restore-session";
import { useRestoreSession } from "../useRestoreSession";

vi.mock("~/libs/analytics", () => ({ confirmAnalyticsIdentity: vi.fn() }));
vi.mock("../tasks/restore-session", () => ({ restoreSession: vi.fn() }));

describe("useRestoreSession", () => {
	it.each(["success", "failure"])(
		"подтверждает пользователя один раз после восстановления (%s)",
		async (result) => {
			vi.clearAllMocks();
			vi.mocked(restoreSession).mockImplementation(async () => {
				if (result === "failure") throw new Error("Service Worker unavailable");
			});
			const hook = renderHook(useRestoreSession, { wrapper: StrictMode });
			expect(restoreSession).toHaveBeenCalledTimes(1);
			expect(confirmAnalyticsIdentity).not.toHaveBeenCalled();
			await waitFor(() => expect(confirmAnalyticsIdentity).toHaveBeenCalledTimes(1));
			hook.unmount();
		},
	);
});
