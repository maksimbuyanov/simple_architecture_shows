export interface PosterCardProps {
	name: string;
	image: string | undefined;
	summary: string;
	isFavorite: boolean;
	isPending: boolean;
	canToggleFavorite: boolean;
	onToggle: () => void;
}
