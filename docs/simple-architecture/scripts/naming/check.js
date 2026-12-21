import path from "node:path";

const limit = 120;

export function check({ file, name, lines, kind, owner }, { config }, issue) {
	const stem = path.posix.parse(name).name.replace(/\.module$/, "");
	const entry =
		kind === "main" ||
		[config.view, config.entry, config.presenter].includes(name) ||
		(owner && /^usePresenter\.[jt]sx?$/.test(name));
	if (!entry && !config.fileName.test(stem))
		issue(file, `Переименуйте файл «${name}». В проекте принят формат ${config.filePattern}.`);
	if (lines > limit)
		issue(
			file,
			`В файле ${lines} строк. Вынесите отдельную часть, чтобы осталось до ${limit} строк.`,
			limit + 1,
		);
}

export function finish({ dirs, config }, issue) {
	for (const dir of dirs) {
		const name = path.posix.basename(dir);
		if (!config.folderName.test(name))
			issue(dir, `Переименуйте папку «${name}». В проекте принят формат ${config.folderPattern}.`);
	}
}
