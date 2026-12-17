export function formatPremiereYear(
	premiered: string | null | undefined,
): string {
	return premiered?.slice(0, 4) ?? "—";
}
