import { matches } from "../engine/tree.js";

// Проверка путей через utils, в том числе через несколько промежуточных файлов.
export function checkDependencies({ files, config }, issue) {
	const done = new Set(),
		active = new Set();
	function visit(item) {
		if (done.has(item)) return;
		active.add(item);
		for (const { target, line, typeOnly } of item.refs) {
			if (typeOnly || target?.kind !== "libs") continue;
			if (active.has(target))
				issue(
					item.file,
					`Цикл зависимостей через ${target.file}. Выделите независимую функцию.`,
					line,
				);
			else visit(target);
		}
		active.delete(item);
		done.add(item);
	}
	for (const item of files.values()) {
		if (item.kind !== "libs") continue;
		visit(item);
		if (item.parts[2] !== "core") continue;
		const seen = new Set();
		function forbidden(file) {
			if (seen.has(file)) return false;
			seen.add(file);
			return file.refs.some(({ to, spec }) =>
				to
					? to.entity === "libs/ui-kit" ||
						(to.entity === item.entity &&
							(to.parts[2] === "adapters" ||
								to.parts[2] === "core" ||
								(to.parts[2] === "utils" && to.refs && forbidden(to))))
					: spec && matches(spec, config.uiImports),
			);
		}
		for (const { target, line } of item.refs) {
			if (
				target?.entity === "libs/ui-kit" ||
				(target?.entity === item.entity && target.parts[2] === "utils" && forbidden(target))
			)
				issue(
					item.file,
					"Core может подключать только независимые utils без UI, adapters и обратных зависимостей от core.",
					line,
				);
		}
	}
}
