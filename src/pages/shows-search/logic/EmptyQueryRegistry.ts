/** Единая нормализация ключа запроса для реестра и дедупликации в дебаунсе */
export const normalizeQuery = (query: string) => query.trim().toLowerCase();

export const EMPTY_RESULT_ERROR_CODE = "empty";

/**
 * Сигнал «выдача пустая» из бизнес-кода в дебаунс.
 * Не ошибка в обычном смысле: дебаунс ловит её, запоминает запрос
 * как пустой и переводит состояние в success, а не error.
 */
export class EmptyResultError extends Error {
	readonly code = EMPTY_RESULT_ERROR_CODE;

	constructor(message = "Search returned empty result") {
		super(message);
		this.name = "EmptyResultError";
	}
}

export const isEmptyResultError = (err: unknown): err is EmptyResultError =>
	err instanceof EmptyResultError;

/**
 * Запоминает последний поисковый запрос, вернувший пустой результат.
 *
 * Если новый запрос начинается с запомненного «пустого» — сеть не трогаем:
 * уточнение строки только сужает выдачу TVmaze, результата всё равно не будет.
 * Точное совпадение — частный случай startsWith (строка начинается сама с себя).
 *
 * Память живёт, пока пользователь остаётся в «пустой ветке»: первый же запрос,
 * не начинающийся с запомненного, должен её стереть (clear). Благодаря этому
 * скип возможен только в непрерывной цепочке после пустого ответа — то есть
 * экран к моменту скипа уже пуст, отдельный сброс UI не нужен.
 */
export class EmptyQueryRegistry {
	private lastEmptyQuery: string | null = null;

	/** Фабрика */
	static create() {
		return new EmptyQueryRegistry();
	}

	/** true — запрос отправлять не нужно, результат гарантированно пуст */
	shouldSkip = (query: string): boolean => {
		const key = normalizeQuery(query);
		if (key.length === 0 || this.lastEmptyQuery === null) {
			return false;
		}
		return key.startsWith(this.lastEmptyQuery);
	};

	/** Вызывается, когда запрос вернул пустую выдачу */
	registerEmpty = (query: string): void => {
		const key = normalizeQuery(query);
		if (key.length === 0) {
			return;
		}
		this.lastEmptyQuery = key;
	};

	/** Вызывается на запросе вне пустой ветки — память стирается */
	clear = (): void => {
		this.lastEmptyQuery = null;
	};
}

/** Общий инстанс приложения (позже можно заменить стораж на localStorage) */
export const emptyQueryRegistry = EmptyQueryRegistry.create();
