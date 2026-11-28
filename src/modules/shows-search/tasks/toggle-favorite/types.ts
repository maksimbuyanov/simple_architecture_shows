import type { ApiError } from "~/shared/api/errors";

export type FavoriteAction = "add" | "remove";

export type ToggleFavoriteResult =
	| { ok: true; action: FavoriteAction }
	| { ok: false; action: FavoriteAction; error: ApiError };
