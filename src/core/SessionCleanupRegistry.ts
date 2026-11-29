type Cleanup = () => void;

/**
 * Реестр очисток персональных данных при завершении сессии (logout/401).
 *
 * Владельцы сторов регистрируют свою очистку, а общий session-end
 * (`invalidateSession`/`cleanStorages`) вызывает run(). Так общий код
 * не импортирует сторы фич, и между модулями не появляется связности.
 */
export class SessionCleanupRegistry {
	private cleanups = new Set<Cleanup>();

	/** Фабрика */
	static create() {
		return new SessionCleanupRegistry();
	}

	/** Зарегистрировать очистку; возвращает функцию отмены. */
	register = (cleanup: Cleanup): (() => void) => {
		this.cleanups.add(cleanup);
		return () => this.cleanups.delete(cleanup);
	};

	/** Выполнить все зарегистрированные очистки. */
	run = (): void => {
		for (const cleanup of this.cleanups) {
			cleanup();
		}
	};
}

/** Общий инстанс приложения */
export const sessionCleanupRegistry = SessionCleanupRegistry.create();
