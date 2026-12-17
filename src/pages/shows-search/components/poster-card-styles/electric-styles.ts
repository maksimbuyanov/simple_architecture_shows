export const ELECTRIC_BORDER_CSS = `
.show-poster-electric-svg {
	position: absolute;
	width: 0;
	height: 0;
	overflow: hidden;
	pointer-events: none;
}

.show-poster-shell {
	--electric-border-color: #dd8448;
	--electric-light-color: #ffb27a;
}

.show-poster__electric {
	position: absolute;
	inset: -2px;
	z-index: 0;
	border-radius: 26px;
	pointer-events: none;
}

.show-poster__electric-background {
	position: absolute;
	inset: -8px;
	border-radius: 32px;
	filter: blur(32px);
	opacity: 0.3;
	background: linear-gradient(
		-30deg,
		var(--electric-light-color),
		transparent,
		var(--electric-border-color)
	);
}

.show-poster__electric-overlay {
	position: absolute;
	inset: -6px;
	border-radius: 30px;
	mix-blend-mode: overlay;
	filter: blur(16px);
	background: linear-gradient(
		-30deg,
		#fff,
		transparent 30%,
		transparent 70%,
		#fff
	);
}

.show-poster__electric-overlay--1 {
	opacity: 1;
}

.show-poster__electric-overlay--2 {
	opacity: 0.5;
}

.show-poster__electric-glow {
	position: absolute;
	inset: 0;
	border-radius: 26px;
}

.show-poster__electric-glow--1 {
	border: 2px solid rgba(221, 132, 72, 0.6);
	filter: blur(1px);
}

.show-poster__electric-glow--2 {
	border: 2px solid var(--electric-light-color);
	filter: blur(4px);
}

.show-poster__electric-border {
	position: absolute;
	inset: 0;
	border: 2px solid var(--electric-border-color);
	border-radius: 26px;
	filter: url(#show-poster-electric-filter);
}
`;
