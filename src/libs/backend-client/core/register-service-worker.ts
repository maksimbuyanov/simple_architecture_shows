/**
 * Регистрация Service Worker — «локального backend».
 * Прямой доступ к `navigator.serviceWorker` живёт в libs, не в точке входа.
 */
export function registerServiceWorker(): void {
	if (!("serviceWorker" in navigator)) {
		return;
	}
	void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, {
		type: "module",
	});
}
