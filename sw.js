// src/backend/contract/messages.ts
var e = {
	getShows: "shows.list",
	getGenres: "genres.list",
	addFavorite: "favorites.add",
	deleteFavorite: "favorites.delete",
	getFavorites: "favorites.list",
	login: "auth.login",
	logout: "auth.logout",
	restore: "auth.restore"
}, t = class extends Error {
	code;
	constructor(e, t) {
		super(t), this.name = "BackendError", this.code = e;
	}
};
// src/backend/router/router.ts
function n(e) {
	let n = 0;
	function r(e) {
		return !e || e < 1 ? !1 : (n += 1, n % e === 0);
	}
	async function i(n) {
		if (r(n.meta?.failEvery)) return {
			id: n.id,
			command: n.command,
			ok: !1,
			error: {
				code: "INTERNAL",
				message: `Chaos: искусственно упал каждый ${n.meta?.failEvery}-й запрос`
			}
		};
		let i = e[n.command];
		if (!i) return {
			id: n.id,
			command: n.command,
			ok: !1,
			error: {
				code: "UNKNOWN_COMMAND",
				message: `Unknown command: ${n.command}`
			}
		};
		try {
			let e = await i(n.params);
			return {
				id: n.id,
				command: n.command,
				ok: !0,
				data: e
			};
		} catch (e) {
			return {
				id: n.id,
				command: n.command,
				ok: !1,
				error: {
					code: e instanceof t ? e.code : "INTERNAL",
					message: e instanceof Error ? e.message : String(e)
				}
			};
		}
	}
	return { dispatch: i };
}
// src/backend/service/auth-service.ts
var r = /^[^\s@]+@[^\s@]+\.[^\s@]+$/, i = 6048e5, a = null;
function o(e) {
	return e.trim().toLowerCase();
}
function s(e, t = Date.now()) {
	return t > e.expiresAt;
}
async function c(e) {
	let n = o(e.email);
	if (!r.test(n)) throw new t("BAD_REQUEST", "Введите корректный email");
	return a = {
		id: crypto.randomUUID(),
		user: { email: n },
		expiresAt: Date.now() + i
	}, {
		user: a.user,
		sessionId: a.id
	};
}
async function l(e) {
	let n = a;
	if (!n || n.id !== e.sessionId) throw new t("UNAUTHORIZED", "Сессия неактивна, войдите заново");
	if (s(n)) throw a = null, new t("UNAUTHORIZED", "Сессия истекла, войдите заново");
	return n.user;
}
async function ee(e) {
	return a?.id === e.sessionId && (a = null), null;
}
function u() {
	return a ? s(a) ? (a = null, null) : a.user : null;
}
// src/backend/repository/database.ts
var d = "tv-shows-explorer", f = "cache", p = "favorites", m = "email", h = null;
function g() {
	return h ||= y().catch((e) => {
		throw h = null, e;
	}), h;
}
function _(e, t, n) {
	e.objectStoreNames.contains("cache") || e.createObjectStore(f, { keyPath: "key" }), t < 2 ? (e.objectStoreNames.contains("favorites") && e.deleteObjectStore(p), e.createObjectStore(p, { keyPath: ["email", "id"] }).createIndex(m, "email")) : t < 3 && v(e, n);
}
function v(e, t) {
	if (!e.objectStoreNames.contains("favorites")) {
		e.createObjectStore(p, { keyPath: ["email", "id"] }).createIndex(m, "email");
		return;
	}
	let n = t.objectStore(p);
	n.indexNames.contains("email") || n.createIndex(m, "email");
}
function y() {
	return new Promise((e, t) => {
		let n = indexedDB.open(d, 3);
		n.onupgradeneeded = (e) => {
			let t = n.transaction;
			t && _(n.result, e.oldVersion, t);
		}, n.onblocked = () => {
			console.warn(`IndexedDB "${d}" upgrade blocked by another tab`);
		}, n.onsuccess = () => {
			let t = n.result;
			t.onversionchange = () => {
				t.close(), h = null;
			}, e(t);
		}, n.onerror = () => t(n.error ?? /* @__PURE__ */ Error("Failed to open IndexedDB"));
	});
}
async function b(e, t, n) {
	let r = await g();
	return new Promise((i, a) => {
		let o = n(r.transaction(e, t).objectStore(e));
		o.onsuccess = () => i(o.result), o.onerror = () => a(o.error ?? /* @__PURE__ */ Error("IndexedDB request failed"));
	});
}
// src/backend/repository/favorites-repository.ts
async function x(e, t) {
	let n = {
		email: e,
		id: t.id,
		show: t,
		addedAt: Date.now()
	};
	await b(p, "readwrite", (e) => e.put(n));
}
async function S(e, t) {
	await b(p, "readwrite", (n) => n.delete([e, t]));
}
async function C(e) {
	return (await b(p, "readonly", (t) => t.index(m).getAll(IDBKeyRange.only(e)))).sort((e, t) => t.addedAt - e.addedAt);
}
async function w(e, t = Date.now()) {
	let n = await b(f, "readonly", (t) => t.get(e));
	return !n || t - n.timestamp > 3e5 ? null : n.payload;
}
async function T(e, t) {
	let n = {
		key: e,
		payload: t,
		timestamp: Date.now()
	};
	await b(f, "readwrite", (e) => e.put(n));
}
async function E(e) {
	return (await b("cache", "readonly", (t) => t.get(e)))?.payload ?? null;
}
// src/backend/tvmaze/client.ts
var D = "https://api.tvmaze.com";
async function O(e) {
	let t = await fetch(`${D}${e}`);
	if (!t.ok) throw Error(`TVmaze request failed: ${t.status}`);
	return await t.json();
}
function k(e) {
	return {
		id: e.id,
		name: e.name,
		genres: e.genres,
		summary: e.summary,
		image: e.image,
		rating: e.rating,
		premiered: e.premiered,
		status: e.status
	};
}
async function A(e) {
	return (await O(`/shows?page=${e}`)).map(k);
}
async function j(e) {
	return (await O(`/search/shows?q=${encodeURIComponent(e)}`)).map((e) => k(e.show));
}
async function M(e) {
	return k(await O(`/shows/${e}`));
}
function N(e) {
	return e && e > 0 ? Math.floor(e) : 1;
}
function P(e) {
	return e && e > 0 ? Math.floor(e) : 20;
}
function F(e, t, n) {
	let r = e.length, i = Math.max(1, Math.ceil(r / n)), a = Math.min(t, i), o = (a - 1) * n;
	return {
		items: e.slice(o, o + n),
		page: a,
		pageSize: n,
		totalItems: r,
		totalPages: i,
		hasNext: a < i,
		hasPrev: a > 1
	};
}
function I(e, t, n, r) {
	return {
		items: e,
		page: t,
		pageSize: n,
		totalItems: null,
		totalPages: null,
		hasNext: r,
		hasPrev: t > 1
	};
}
// src/backend/service/shows-service.ts
var L = 250, R = (e) => `tvmaze:show:${e}`;
async function z(e) {
	let t = N(e.page), n = P(e.pageSize), r = e.genres ?? [], i = e.query?.trim() ?? "";
	return i ? q(i, r, t, n) : J(r, t, n);
}
function B(e, t) {
	if (t.length === 0) return e;
	let n = new Set(t);
	return e.filter((e) => e.genres.some((e) => n.has(e)));
}
async function V(e) {
	let t = e.query.trim();
	if (t.length === 0) return [];
	let n = await G(t), r = /* @__PURE__ */ new Set();
	for (let e of n) for (let t of e.genres) r.add(t);
	return [...r];
}
async function H(e, t) {
	let n = await w(e);
	if (n !== null) return n;
	let r = await t();
	return await T(e, r), r;
}
async function U(e) {
	await Promise.all(e.map((e) => T(R(e.id), e)));
}
async function W(e) {
	let t = await E(R(e));
	if (t) return t;
	try {
		let t = await M(e);
		return await U([t]), t;
	} catch {
		return null;
	}
}
async function G(e) {
	return H(`tvmaze:search:${e.toLowerCase()}`, async () => {
		let t = await j(e);
		return await U(t), t;
	});
}
async function K(e) {
	return H(`tvmaze:shows-page:${e}`, async () => {
		let t = await A(e);
		return await U(t), t;
	});
}
async function q(e, t, n, r) {
	return F(B(await G(e), t), n, r);
}
async function J(e, t, n) {
	let r = (t - 1) * n, i = Math.floor(r / L), a = r % L, o = B(await K(i), e).slice(a);
	if (o.length < n) {
		let t = B(await K(i + 1).catch(() => []), e);
		o = o.concat(t);
	}
	let s = o.slice(0, n);
	return I(s, t, n, s.length === n);
}
// src/backend/service/favorites-service.ts
function Y() {
	let e = u();
	if (!e) throw new t("UNAUTHORIZED", "Требуется авторизация");
	return e.email;
}
async function X(e) {
	let t = Y(), n = await W(e.id);
	if (!n) throw Error(`Не удалось получить шоу ${e.id}: ни в кеше, ни в TVmaze`);
	return await x(t, n), null;
}
async function Z(e) {
	return await S(Y(), e.id), null;
}
async function Q() {
	return (await C(Y())).map((e) => e.show);
}
// src/backend/sw.ts
var $ = self, te = n({
	[e.getShows]: z,
	[e.getGenres]: V,
	[e.addFavorite]: X,
	[e.deleteFavorite]: Z,
	[e.getFavorites]: Q,
	[e.login]: c,
	[e.logout]: ee,
	[e.restore]: l
});
$.addEventListener("install", (e) => {
	e.waitUntil($.skipWaiting());
}), $.addEventListener("activate", (e) => {
	e.waitUntil($.clients.claim());
}), $.addEventListener("message", (e) => {
	let t = e.data;
	t && typeof t.id == "string" && t.command && e.waitUntil(te.dispatch(t).then(ne(e)));
});
function ne(e) {
	return (t) => {
		(e.ports[0] ?? e.source)?.postMessage(t);
	};
}
