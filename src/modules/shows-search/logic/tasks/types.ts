export type ShowsActionResult =
	| { ok: true; stale?: true; empty?: true }
	| { ok: false; stage: "shows" | "genres"; error: string };
