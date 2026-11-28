import type { ApiError } from "~/shared/api/errors";

export type ShowsActionResult =
	| { ok: true; stale?: true; empty?: true }
	| { ok: false; stage: "shows" | "genres"; error: ApiError };
