import debounce from "debounce";

export type InputDebounceState = "idle" | "loading" | "success" | "error";

export type InputDebounceOptions<Value, Result> = {
	/** Запрос, который выполняется после паузы ввода */
	run: (value: Value, signal: AbortSignal) => Promise<Result>;
	/** Пауза после последнего ввода, мс (по умолчанию 300) */
	delay?: number;
	/** Значения, которые не нужно отправлять в run */
	shouldSkip?: (value: Value) => boolean;
	/** Нормализация значения для проверки повтора (по умолчанию String) */
	normalize?: (value: Value) => string;
	/** Колбэк смены состояния */
	onState?: (state: InputDebounceState) => void;
};

export type InputDebounceRunner<Value> = {
	push: (value: Value) => void;
	cancel: () => void;
};

/**
 * Дебаунс ввода + отмена устаревших запросов + пропуск повтора последнего.
 * Не зависит от React: состоянием наружу сообщает через onState.
 */
export const createInputDebounce = <Value, Result>({
	run,
	delay = 300,
	shouldSkip = () => false,
	normalize = (value) => String(value),
	onState = () => {},
}: InputDebounceOptions<Value, Result>): InputDebounceRunner<Value> => {
	let controller = new AbortController();
	let lastExecuted: string | null = null;

	const execute = async (value: Value) => {
		controller.abort();
		controller = new AbortController();
		const signal = controller.signal;
		const key = normalize(value);

		if (lastExecuted === key) {
			onState("success");
			return;
		}

		if (shouldSkip(value)) {
			onState("success");
			return;
		}

		onState("loading");
		try {
			await run(value, signal);
			if (signal.aborted) {
				return;
			}
			lastExecuted = key;
			onState("success");
		} catch (error) {
			if (signal.aborted) {
				return;
			}
			console.error(error);
			lastExecuted = null;
			onState("error");
		}
	};

	const debounced = debounce(execute, delay);

	return {
		push: (value: Value) => debounced(value),
		cancel: () => debounced.clear(),
	};
};
