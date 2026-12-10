import { ActionIcon, Image, Text, Tooltip } from "~/libs/ui";

import type { PosterCardProps } from "./types";

const FALLBACK_IMAGE = "https://placehold.co/400x600?text=No+image";

export function PosterCard(props: PosterCardProps) {
	const {
		name,
		image,
		summary,
		isFavorite,
		isPending,
		canToggleFavorite,
		onToggle,
	} = props;

	return (
		<article
			className={
				isFavorite
					? "show-poster-shell show-poster-shell--favorite"
					: "show-poster-shell"
			}
		>
			{isFavorite && (
				<span className="show-poster__electric" aria-hidden>
					<span className="show-poster__electric-background" />
					<span className="show-poster__electric-overlay show-poster__electric-overlay--1" />
					<span className="show-poster__electric-overlay show-poster__electric-overlay--2" />
					<span className="show-poster__electric-glow show-poster__electric-glow--1" />
					<span className="show-poster__electric-glow show-poster__electric-glow--2" />
					<span className="show-poster__electric-border" />
				</span>
			)}
			<div className="show-poster">
				<div className="show-poster__image">
					<Image
						src={image}
						alt={name}
						fit="cover"
						w="100%"
						h="100%"
						fallbackSrc={FALLBACK_IMAGE}
					/>
				</div>
				<div className="show-poster__title">
					<span className="show-poster__title-text">{name}</span>
				</div>
				<div className="show-poster__description">
					<Text className="show-poster__summary" size="sm" lineClamp={4}>
						{summary}
					</Text>
					<div className="show-poster__actions">
						<Tooltip
							label="Войдите, чтобы управлять избранным"
							disabled={canToggleFavorite}
							withArrow
						>
							<ActionIcon
								className="show-poster__favorite"
								variant={isFavorite ? "filled" : "light"}
								color="yellow"
								size="lg"
								radius="xl"
								disabled={isPending || !canToggleFavorite}
								aria-label={isFavorite ? "Убрать из избранного" : "В избранное"}
								onClick={onToggle}
							>
								{isFavorite ? "★" : "☆"}
							</ActionIcon>
						</Tooltip>
					</div>
				</div>
			</div>
		</article>
	);
}
