export const BASE_POSTER_CSS = `
.show-poster-shell { position: relative; aspect-ratio: 2 / 3; border-radius: 24px; isolation: isolate; transition: transform 0.3s ease; }
.show-poster-shell:hover { transform: translateY(-2px); }
.show-poster { position: absolute; inset: 0; z-index: 1; overflow: hidden; border-radius: 24px; background: #10131a; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35); }
.show-poster-shell--favorite .show-poster { box-shadow: none; }
.show-poster__image { position: absolute; inset: 0; width: 100%; height: 100%; }
.show-poster__image img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.45s ease; }
.show-poster-shell:hover .show-poster__image img { transform: scale(1.04); }
.show-poster__title { position: absolute; left: 20px; bottom: 20px; z-index: 5; max-width: calc(100% - 40px); padding: 6px 16px; border-radius: 999px; background: rgba(8, 10, 16, 0.78); backdrop-filter: blur(6px); }
.show-poster__title-text { display: block; overflow: hidden; color: #fff; font-weight: 600; font-size: 0.95rem; line-height: 1.2; white-space: nowrap; text-overflow: ellipsis; }
.show-poster__description { position: absolute; left: 0; right: 0; bottom: 0; z-index: 4; display: flex; flex-direction: column; gap: 14px; max-height: 72%; padding: 18px 20px 76px; background: linear-gradient(to top, rgba(5, 7, 12, 0.98) 0%, rgba(5, 7, 12, 0.92) 70%, rgba(5, 7, 12, 0.72) 100%); border-radius: 24px 24px 0 0; opacity: 0; transform: translateY(100%); transition: transform 0.35s ease, opacity 0.35s ease; }
.show-poster-shell:hover .show-poster__description { opacity: 1; transform: translateY(0); }
.show-poster__summary { color: #e8ecf4; }
.show-poster__actions { display: flex; justify-content: flex-end; }
.show-poster__favorite { opacity: 0; transform: scale(0.7); pointer-events: none; transition: opacity 0.2s ease 0.35s, transform 0.2s ease 0.35s; }
.show-poster-shell:hover .show-poster__favorite { opacity: 1; transform: scale(1); pointer-events: auto; }
`;
