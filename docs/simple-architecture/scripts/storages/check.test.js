import test from "node:test";
import { invalid, valid } from "../engine/fixtures.js";

test("Подписка вместо мутаторов", async (t) => {
	const config = {};
	await valid(
		t,
		{ "storages/cart.ts": "class Cart {get total(){return 1} useItems(){} }" },
		config,
	);
	await invalid(t, "storages", { "storages/cart.ts": "class Cart {setItems(){} }" }, config);
});
