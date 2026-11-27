export interface FavoriteCardProps {
	name: string;
	image?: string;
	rating: number | null;
	year: string;
	isPending: boolean;
	onToggle: VoidFunction;
}
