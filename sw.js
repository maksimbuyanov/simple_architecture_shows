// src/backend/broadcast.ts
async function e(e, t) {
	let n = await e.matchAll({
		type: "window",
		includeUncontrolled: !0
	});
	for (let e of n) e.postMessage(t);
}
// src/backend/contract/feature-flags.ts
var t = "shows.cardStyle", n = {
	getShows: "shows.list",
	getGenres: "genres.list",
	addFavorite: "favorites.add",
	deleteFavorite: "favorites.delete",
	getFavorites: "favorites.list",
	login: "auth.login",
	logout: "auth.logout",
	restore: "auth.restore",
	getFlags: "flags.list",
	getFlagSettings: "flags.settings",
	setFlag: "flags.set"
}, r = class extends Error {
	code;
	constructor(e, t) {
		super(t), this.name = "BackendError", this.code = e;
	}
};
// src/backend/router/router.ts
function i(e) {
	let t = 0;
	function n(e) {
		return !e || e < 1 ? !1 : (t += 1, t % e === 0);
	}
	async function i(t) {
		if (n(t.meta?.failEvery)) return {
			id: t.id,
			command: t.command,
			ok: !1,
			error: {
				code: "INTERNAL",
				message: `Chaos: искусственно упал каждый ${t.meta?.failEvery}-й запрос`
			}
		};
		let i = e[t.command];
		if (!i) return {
			id: t.id,
			command: t.command,
			ok: !1,
			error: {
				code: "UNKNOWN_COMMAND",
				message: `Unknown command: ${t.command}`
			}
		};
		try {
			let e = await i(t.params);
			return {
				id: t.id,
				command: t.command,
				ok: !0,
				data: e
			};
		} catch (e) {
			return {
				id: t.id,
				command: t.command,
				ok: !1,
				error: {
					code: e instanceof r ? e.code : "INTERNAL",
					message: e instanceof Error ? e.message : String(e)
				}
			};
		}
	}
	return { dispatch: i };
}
// src/backend/service/auth-service.ts
var a = /^[^\s@]+@[^\s@]+\.[^\s@]+$/, o = 6048e5, s = null;
function ee(e) {
	return e.trim().toLowerCase();
}
function c(e, t = Date.now()) {
	return t > e.expiresAt;
}
async function te(e) {
	let t = ee(e.email);
	if (!a.test(t)) throw new r("BAD_REQUEST", "Введите корректный email");
	return s = {
		id: crypto.randomUUID(),
		user: { email: t },
		expiresAt: Date.now() + o
	}, {
		user: s.user,
		sessionId: s.id
	};
}
async function ne(e) {
	let t = s;
	if (!t || t.id !== e.sessionId) throw new r("UNAUTHORIZED", "Сессия неактивна, войдите заново");
	if (c(t)) throw s = null, new r("UNAUTHORIZED", "Сессия истекла, войдите заново");
	return t.user;
}
async function l(e) {
	return s?.id === e.sessionId && (s = null), null;
}
function u() {
	return s ? c(s) ? (s = null, null) : s.user : null;
}
// src/backend/repository/database.ts
var d = "tv-shows-explorer", f = "cache", p = "favorites", m = "flags", h = "email", g = null;
function _() {
	return g ||= x().catch((e) => {
		throw g = null, e;
	}), g;
}
function v(e, t, n) {
	e.objectStoreNames.contains("cache") || e.createObjectStore(f, { keyPath: "key" }), t < 2 ? (e.objectStoreNames.contains("favorites") && e.deleteObjectStore(p), e.createObjectStore(p, { keyPath: ["email", "id"] }).createIndex(h, "email")) : t < 3 && b(e, n), y(e);
}
function y(e) {
	e.objectStoreNames.contains("flags") || e.createObjectStore(m, { keyPath: "name" });
}
function b(e, t) {
	if (!e.objectStoreNames.contains("favorites")) {
		e.createObjectStore(p, { keyPath: ["email", "id"] }).createIndex(h, "email");
		return;
	}
	let n = t.objectStore(p);
	n.indexNames.contains("email") || n.createIndex(h, "email");
}
function x() {
	return new Promise((e, t) => {
		let n = indexedDB.open(d, 4);
		n.onupgradeneeded = (e) => {
			let t = n.transaction;
			t && v(n.result, e.oldVersion, t);
		}, n.onblocked = () => {
			console.warn(`IndexedDB "${d}" upgrade blocked by another tab`);
		}, n.onsuccess = () => {
			let t = n.result;
			t.onversionchange = () => {
				t.close(), g = null;
			}, e(t);
		}, n.onerror = () => t(n.error ?? /* @__PURE__ */ Error("Failed to open IndexedDB"));
	});
}
async function S(e, t, n) {
	let r = await _();
	return new Promise((i, a) => {
		let o = n(r.transaction(e, t).objectStore(e));
		o.onsuccess = () => i(o.result), o.onerror = () => a(o.error ?? /* @__PURE__ */ Error("IndexedDB request failed"));
	});
}
// src/backend/repository/favorites-repository.ts
async function re(e, t) {
	let n = {
		email: e,
		id: t.id,
		show: t,
		addedAt: Date.now()
	};
	await S(p, "readwrite", (e) => e.put(n));
}
async function C(e, t) {
	await S(p, "readwrite", (n) => n.delete([e, t]));
}
async function ie(e) {
	return (await S(p, "readonly", (t) => t.index(h).getAll(IDBKeyRange.only(e)))).sort((e, t) => t.addedAt - e.addedAt);
}
async function ae(e, t = Date.now()) {
	let n = await S(f, "readonly", (t) => t.get(e));
	return !n || t - n.timestamp > 3e5 ? null : n.payload;
}
async function w(e, t) {
	let n = {
		key: e,
		payload: t,
		timestamp: Date.now()
	};
	await S(f, "readwrite", (e) => e.put(n));
}
async function oe(e) {
	return (await S("cache", "readonly", (t) => t.get(e)))?.payload ?? null;
}
// src/backend/tvmaze/client.ts
var se = "https://api.tvmaze.com";
async function T(e) {
	let t = await fetch(`${se}${e}`);
	if (!t.ok) throw Error(`TVmaze request failed: ${t.status}`);
	return await t.json();
}
function E(e) {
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
async function D(e) {
	return (await T(`/shows?page=${e}`)).map(E);
}
async function O(e) {
	return (await T(`/shows?q=${encodeURIComponent(e)}`)).map(E);
}
async function k(e) {
	return E(await T(`/shows/${e}`));
}
function A(e) {
	return e && e > 0 ? Math.floor(e) : 1;
}
function j(e) {
	return e && e > 0 ? Math.floor(e) : 20;
}
function M(e, t, n) {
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
function N(e, t, n, r) {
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
var P = 250, F = (e) => `tvmaze:show:${e}`;
async function I(e) {
	let t = A(e.page), n = j(e.pageSize), r = e.genres ?? [], i = e.query?.trim() ?? "";
	return i ? W(i, r, t, n) : G(r, t, n);
}
function L(e, t) {
	if (t.length === 0) return e;
	let n = new Set(t);
	return e.filter((e) => e.genres.some((e) => n.has(e)));
}
async function R(e) {
	let t = e.query.trim();
	if (t.length === 0) return [];
	let n = await H(t), r = /* @__PURE__ */ new Set();
	for (let e of n) for (let t of e.genres) r.add(t);
	return [...r];
}
async function z(e, t) {
	let n = await ae(e);
	if (n !== null) return n;
	let r = await t();
	return await w(e, r), r;
}
async function B(e) {
	await Promise.all(e.map((e) => w(F(e.id), e)));
}
async function V(e) {
	let t = await oe(F(e));
	if (t) return t;
	try {
		let t = await k(e);
		return await B([t]), t;
	} catch {
		return null;
	}
}
async function H(e) {
	return z(`tvmaze:shows-by-name:${e.toLowerCase()}`, async () => {
		let t = await O(e);
		return await B(t), t;
	});
}
async function U(e) {
	return z(`tvmaze:shows-page:${e}`, async () => {
		let t = await D(e);
		return await B(t), t;
	});
}
async function W(e, t, n, r) {
	return M(L(await H(e), t), n, r);
}
async function G(e, t, n) {
	let r = (t - 1) * n, i = Math.floor(r / P), a = r % P, o = L(await U(i), e).slice(a);
	if (o.length < n) {
		let t = L(await U(i + 1).catch(() => []), e);
		o = o.concat(t);
	}
	let s = o.slice(0, n);
	return N(s, t, n, s.length === n);
}
// src/backend/service/favorites-service.ts
function K() {
	let e = u();
	if (!e) throw new r("UNAUTHORIZED", "Требуется авторизация");
	return e.email;
}
async function ce(e) {
	let t = K(), n = await V(e.id);
	if (!n) throw Error(`Не удалось получить шоу ${e.id}: ни в кеше, ни в TVmaze`);
	return await re(t, n), null;
}
async function le(e) {
	return await C(K(), e.id), null;
}
async function ue() {
	return (await ie(K())).map((e) => e.show);
}
// src/backend/contract/entities.ts
var de = ["authenticated", "guest"];
// src/backend/repository/flags-repository.ts
async function q(e) {
	return await S("flags", "readonly", (t) => t.get(e)) ?? null;
}
async function fe(e) {
	await S(m, "readwrite", (t) => t.put(e));
}
// src/backend/service/feature-flags-service.ts
var J = [{
	name: t,
	options: ["classic", "poster"],
	defaultValue: "classic"
}];
function Y(e) {
	return {
		authenticated: e.defaultValue,
		guest: e.defaultValue
	};
}
async function X(e) {
	let t = await q(e.name);
	return {
		...Y(e),
		...t?.values ?? {}
	};
}
function pe(e) {
	return e ? "authenticated" : "guest";
}
function Z(e) {
	if (!e || e.email !== "administra@tor.ru") throw new r("UNAUTHORIZED", "Управлять флагами может только администратор");
}
async function me() {
	let e = u(), t = pe(e), n = await Promise.all(J.map(async (e) => ({
		name: e.name,
		value: (await X(e))[t]
	})));
	return e && n.push({
		name: "admin.isAdmin",
		value: e.email === "administra@tor.ru"
	}), n;
}
async function he() {
	return Z(u()), Promise.all(J.map(async (e) => ({
		name: e.name,
		options: e.options,
		values: await X(e)
	})));
}
async function ge(e) {
	Z(u());
	let t = J.find((t) => t.name === e.name);
	if (!t) throw new r("BAD_REQUEST", `Неизвестный флаг: ${e.name}`);
	if (!de.includes(e.group)) throw new r("BAD_REQUEST", `Неизвестная группа: ${e.group}`);
	if (!t.options.includes(e.value)) throw new r("BAD_REQUEST", `Недопустимое значение «${String(e.value)}» для флага ${e.name}`);
	let n = await q(t.name), i = {
		...Y(t),
		...n?.values ?? {},
		[e.group]: e.value
	};
	return await fe({
		name: t.name,
		values: i
	}), {
		name: t.name,
		options: t.options,
		values: i
	};
}
// src/backend/sw.ts
var Q = self, $ = i({
	[n.getShows]: I,
	[n.getGenres]: R,
	[n.addFavorite]: ce,
	[n.deleteFavorite]: le,
	[n.getFavorites]: ue,
	[n.login]: te,
	[n.logout]: l,
	[n.restore]: ne,
	[n.getFlags]: me,
	[n.getFlagSettings]: he,
	[n.setFlag]: async (t) => {
		let n = await ge(t);
		return await e(Q.clients, {
			type: "featureFlag",
			name: t.name,
			value: n.values[t.group],
			group: t.group
		}), n;
	}
});
Q.addEventListener("install", (e) => {
	e.waitUntil(Q.skipWaiting());
}), Q.addEventListener("activate", (e) => {
	e.waitUntil(Q.clients.claim());
}), Q.addEventListener("message", (e) => {
	let t = e.data;
	t && typeof t.id == "string" && t.command && e.waitUntil($.dispatch(t).then(_e(e)));
});
function _e(e) {
	return (t) => {
		(e.ports[0] ?? e.source)?.postMessage(t);
	};
}
