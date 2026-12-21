import path from "node:path";
export function check({ file, name, lines }, { config }, issue) {
	const stem = path.posix.parse(name).name;
	if (
		![config.view, config.entry, config.presenter, ...config.main].includes(name) &&
		!config.fileName.test(stem)
	)
		issue(file, `Имя файла без расширения должно соответствовать ${config.filePattern}.`);
	if (config.maxLines && lines > config.maxLines)
		issue(file, `Разделите файл. Строк ${lines}, лимит ${config.maxLines}.`, config.maxLines + 1);
}
export function finish({ dirs, config }, issue) {
	for (const dir of dirs)
		if (!config.folderName.test(path.posix.basename(dir)))
			issue(dir, `Имя каталога должно соответствовать ${config.folderPattern}.`);
}
