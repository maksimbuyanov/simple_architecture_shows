const BROWSER_ID_KEY = "analytics.browserId";
/** Старый ключ до переименования anonymousId → browserId */
const LEGACY_BROWSER_ID_KEY = "analytics.anonymousId";
const TAB_ID_KEY = "analytics.tabId";
const TAB_VERSION_KEY = "analytics.tabVersion";

/** Идентификаторы, прикладываемые к каждому событию */
export interface TabIdentity {
	/** Стабильный id браузера: переживает перезагрузки и закрытие браузера */
	browserId: string;
	/** Id вкладки: стабилен в рамках вкладки, переживает F5 */
	tabId: string;
	/** Инкремент при каждой перезагрузке вкладки */
	tabVersion: number;
}

function getStorage(kind: "local" | "session"): Storage | null {
	try {
		if (kind === "local") {
			return typeof localStorage === "undefined" ? null : localStorage;
		}
		return typeof sessionStorage === "undefined" ? null : sessionStorage;
	} catch {
		return null;
	}
}

function readItem(storage: Storage | null, key: string): string | null {
	if (!storage) {
		return null;
	}
	try {
		return storage.getItem(key);
	} catch {
		return null;
	}
}

function writeItem(storage: Storage | null, key: string, value: string): void {
	if (!storage) {
		return;
	}
	try {
		storage.setItem(key, value);
	} catch {
		// хранилище недоступно — значение останется только в памяти
	}
}

function createId(): string {
	return crypto.randomUUID();
}

function readBrowserId(storage: Storage | null): string {
	const stored =
		readItem(storage, BROWSER_ID_KEY) ??
		readItem(storage, LEGACY_BROWSER_ID_KEY);
	if (stored) {
		writeItem(storage, BROWSER_ID_KEY, stored);
		return stored;
	}
	const created = createId();
	writeItem(storage, BROWSER_ID_KEY, created);
	return created;
}

function readTabId(storage: Storage | null): string {
	const stored = readItem(storage, TAB_ID_KEY);
	if (stored) {
		return stored;
	}
	const created = createId();
	writeItem(storage, TAB_ID_KEY, created);
	return created;
}

function readTabVersion(storage: Storage | null): number {
	const raw = readItem(storage, TAB_VERSION_KEY);
	const stored = raw === null ? 0 : Number(raw);
	const safe = Number.isFinite(stored) && stored >= 0 ? stored : 0;
	const next = safe + 1;
	writeItem(storage, TAB_VERSION_KEY, String(next));
	return next;
}

function readTabIdentity(): TabIdentity {
	const local = getStorage("local");
	const session = getStorage("session");
	return {
		browserId: readBrowserId(local),
		tabId: readTabId(session),
		tabVersion: readTabVersion(session),
	};
}

let cachedIdentity: TabIdentity | null = null;

/**
 * Идентификаторы текущей вкладки. Версия увеличивается один раз за загрузку
 * страницы: результат кешируется на время жизни модуля.
 */
export function getTabIdentity(): TabIdentity {
	if (!cachedIdentity) {
		cachedIdentity = readTabIdentity();
	}
	return cachedIdentity;
}
