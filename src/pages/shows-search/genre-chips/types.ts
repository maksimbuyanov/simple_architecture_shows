export interface GenreChipsProps {
	genres: Map<string, boolean>;
	onSelect: (genre: string, state: boolean) => void;
	onAll: VoidFunction;
}
