import { ListenerSyncExternalStorage } from "../../core/ListenerSyncExternalStorage";
import { searchShows, type TvmazeShow } from "../../shared/api/tvmaze";
import {
	PAGE_SIZE,
	type SearchStatus,
	type ShowsSearchSnapshot,
} from "./ShowsSearch.types";

const DEBOUNCE_MS = 400;

export class ShowsSearchService extends ListenerSyncExternalStorage {
	private shows: TvmazeShow[] = [];
	private status: SearchStatus = "idle";
	private error: string | null = null;
	private query = "";
	private selectedGenre: string | null = null;
	private page = 1;

	private debounceTimer: ReturnType<typeof setTimeout> | null = null;
	private abortController: AbortController | null = null;

	/** Кэшированный снапшот — новая ссылка только при реальном изменении */
	private cachedSnapshot: ShowsSearchSnapshot = this.buildSnapshot();

	public getSnapshot = (): ShowsSearchSnapshot => this.cachedSnapshot;

	public setQuery = (value: string) => {
		this.query = value;

		if (this.debounceTimer) {
			clearTimeout(this.debounceTimer);
		}

		const trimmed = value.trim();
		if (trimmed.length === 0) {
			this.abortCurrentRequest();
			this.shows = [];
			this.status = "idle";
			this.error = null;
			this.resetFilters();
			this.commit();
			return;
		}

		this.status = "loading";
		this.error = null;
		this.commit();

		this.debounceTimer = setTimeout(() => {
			void this.fetchShows(trimmed);
		}, DEBOUNCE_MS);
	};

	public selectGenre = (genre: string | null) => {
		this.selectedGenre = genre;
		this.page = 1;
		this.commit();
	};

	public setPage = (page: number) => {
		this.page = page;
		this.commit();
	};

	override onDeleteLastSubscriber() {
		if (this.debounceTimer) {
			clearTimeout(this.debounceTimer);
		}
		this.abortCurrentRequest();
	}

	private async fetchShows(query: string) {
		this.abortCurrentRequest();
		this.abortController = new AbortController();

		try {
			const shows = await searchShows(query, this.abortController.signal);
			this.shows = shows;
			this.status = "success";
			this.error = null;
			this.resetFilters();
		} catch (err) {
			if (err instanceof DOMException && err.name === "AbortError") {
				return;
			}
			this.shows = [];
			this.status = "error";
			this.error = err instanceof Error ? err.message : "Unknown error";
			this.resetFilters();
		}

		this.commit();
	}

	private abortCurrentRequest() {
		this.abortController?.abort();
		this.abortController = null;
	}

	private resetFilters() {
		this.selectedGenre = null;
		this.page = 1;
	}

	/** Пересчёт производных данных и обновление кэша снапшота + уведомление */
	private commit() {
		this.cachedSnapshot = this.buildSnapshot();
		this.emitChange();
	}

	private buildSnapshot(): ShowsSearchSnapshot {
		const genres = [
			...new Set(this.shows.flatMap((show) => show.genres)),
		].sort();

		const genre = this.selectedGenre;
		const filtered = genre
			? this.shows.filter((show) => show.genres.includes(genre))
			: this.shows;

		const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
		const page = Math.min(this.page, totalPages);
		const pagedShows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

		return {
			query: this.query,
			status: this.status,
			error: this.error,
			genres,
			selectedGenre: this.selectedGenre,
			page,
			totalPages,
			pagedShows,
			totalCount: this.shows.length,
			filteredCount: filtered.length,
		};
	}
}

export const showsSearchService = new ShowsSearchService();
