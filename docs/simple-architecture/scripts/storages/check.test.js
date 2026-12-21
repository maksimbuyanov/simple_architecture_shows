import test from "node:test";
import { invalid, valid } from "../engine/fixtures.js";

test("Подписка вместо мутаторов", (t) => {
	valid(t, { "storages/cart.ts": "class Cart {get total(){return 1} useItems(){} }" });
	invalid(t, "storages", { "storages/cart.ts": "class Cart {setItems(){} }" });
});

test("Storage без сети, setters и методов с нестандартными именами", (t) => {
	for (const source of [
		"const data={overwrite(){}}",
		"class Store {set value(x){this.x=x}}",
		"export function useCart(){return fetch('/cart')}",
		"export const reset=()=>{}",
	])
		invalid(t, "storages", { "storages/cart.ts": source });
});
