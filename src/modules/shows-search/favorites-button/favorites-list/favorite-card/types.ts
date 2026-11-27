export interface FavoriteCardProps {
	name: string;
	image?: string;
	rating: number | null;
	year: string;
	isFavorite: boolean;
	isPending: boolean;
	onToggle: VoidFunction;
}
