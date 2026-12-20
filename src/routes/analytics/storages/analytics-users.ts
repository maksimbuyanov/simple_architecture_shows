import type { AnalyticsUserSummary } from "~/libs/backend-client/types";
import { BaseStorage, observable } from "~/libs/base-storage";

/** Пользователи аналитики общие для вкладок «Пользователи» и «События» */
export class AnalyticsUsers extends BaseStorage {
	@observable
	accessor users: AnalyticsUserSummary[] = [];
	useUsers = this.createHook(() => this.users);

	@observable
	accessor ready = false;
	useReady = this.createHook(() => this.ready);

	@observable
	accessor loading = false;
	useLoading = this.createHook(() => this.loading);
}
export const analyticsUsersStorage = new AnalyticsUsers();
