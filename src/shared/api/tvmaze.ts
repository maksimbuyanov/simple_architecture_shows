export interface TvmazeShow {
	id: number;
	name: string;
	genres: string[];
	summary: string | null;
	image: { medium: string; original: string } | null;
	rating: { average: number | null };
	premiered: string | null;
	status: string;
}

export interface TvmazeSearchResult {
	score: number;
	show: TvmazeShow;
}

const BASE_URL = "https://api.tvmaze.com";

export async function searchShows(
	query: string,
	signal?: AbortSignal,
): Promise<TvmazeShow[]> {
	const response = await fetch(
		`${BASE_URL}/search/shows?q=${encodeURIComponent(query)}`,
		{ signal },
	);

	if (!response.ok) {
		throw new Error(`TVmaze request failed: ${response.status}`);
	}

	const data: TvmazeSearchResult[] = await response.json();
	return data.map((item) => item.show);
}
