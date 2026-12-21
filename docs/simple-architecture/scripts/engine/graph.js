import { join } from "./tree.js";

// Не сериализуем AST и циклические ссылки между объектами сканера.
export function buildGraph({ config, files, dirs }) {
	const relative = (file) => join(config.source, file);
	const incoming = new Map([...files.keys()].map((file) => [file, new Set()]));
	for (const item of files.values())
		for (const { target } of item.refs)
			if (target) incoming.get(target.file).add(relative(item.file));
	return {
		source: config.source,
		directories: [...dirs].map(relative),
		files: [...files.values()].map((item) => ({
			file: relative(item.file),
			layer: item.kind,
			role: item.role,
			scope: relative(item.scope),
			owner: item.owner ? relative(item.owner) : null,
			parsed: !item.failure,
			imports: item.refs.map(({ spec, line, kind, typeOnly, names, target, path, outside }) => ({
				spec,
				line,
				kind,
				typeOnly,
				names,
				target: target ? relative(target.file) : null,
				resolution: target
					? "local"
					: !spec
						? "dynamic"
						: outside
							? "outside"
							: path
								? "unresolved"
								: "package",
			})),
			importedBy: [...incoming.get(item.file)],
		})),
	};
}
