export function createGenreMap(genres: Iterable<string>): Map<string, boolean> {
	const map = new Map<string, boolean>();
	for (const genre of genres) {
		map.set(genre, false);
	}
	return map;
}
