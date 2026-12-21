// Статические ссылки CSS. Сохраняем переводы строк, чтобы номера совпадали с исходником.
export function parseStyles(source) {
	const text = source.replace(/\/\*[\s\S]*?\*\//g, (value) => value.replace(/[^\n]/g, " "));
	const refs = [];
	for (const match of text.matchAll(
		/(?:@import\s+(?:url\(\s*)?|\bcomposes\s*:[^;{}]+?\s+from\s+)(?:"([^"]+)"|'([^']+)'|([^\s);]+))/gi,
	)) {
		const spec = match[1] ?? match[2] ?? match[3];
		const line = text.slice(0, match.index).split("\n").length;
		refs.push({ spec, line, end: line, names: [], typeOnly: false, kind: "css" });
	}
	return { body: [], refs };
}
