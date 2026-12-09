/**
 * Защита от гонок запросов: запоминает id последнего запуска,
 * чтобы устаревший ответ не перетирал актуальное состояние.
 * Само по себе состояние не реактивно и не является store.
 */
export class RequestGuard {
	private current = 0;

	static create() {
		return new RequestGuard();
	}

	begin = (): number => {
		this.current += 1;
		return this.current;
	};

	isCurrent = (id: number): boolean => id === this.current;
}
