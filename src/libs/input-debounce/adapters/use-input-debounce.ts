import { useEffect, useMemo, useState } from "react";

import {
	createInputDebounce,
	type InputDebounceState,
} from "../core/input-debounce";

export type UseInputDebounceOptions<Value, Result> = {
	run: (value: Value, signal: AbortSignal) => Promise<Result>;
	initialValue: Value;
	delay?: number;
	shouldSkip?: (value: Value) => boolean;
	normalize?: (value: Value) => string;
};

/** React-адаптер дебаунса ввода: состояние + обработчик изменения */
export const useInputDebounce = <Value, Result>({
	run,
	initialValue,
	delay = 300,
	shouldSkip,
	normalize,
}: UseInputDebounceOptions<Value, Result>) => {
	const [input, setInput] = useState<Value>(initialValue);
	const [state, setState] = useState<InputDebounceState>("idle");

	const runner = useMemo(
		() =>
			createInputDebounce({
				run,
				delay,
				shouldSkip,
				normalize,
				onState: setState,
			}),
		[run, delay, shouldSkip, normalize],
	);

	useEffect(() => () => runner.cancel(), [runner]);

	const onChange = (value: Value) => {
		setInput(value);
		runner.push(value);
	};

	return { input, state, onChange };
};
