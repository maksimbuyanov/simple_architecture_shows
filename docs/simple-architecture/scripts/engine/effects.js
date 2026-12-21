import { hook, identifier } from "./names.js";
import { visit } from "./parse.js";

const mutation = /^(push|unshift|splice|pop|shift|sort|reverse|fill|set|add|delete|clear)$/;
const loading = /^(isLoading|loading|pending|isPending|busy|isBusy)$/;
const notification = /^(toast|notify|showToast|showNotification|showError|showSuccess|alert)$/;
const navigation = /^(navigate|redirect|goTo|pushState|replaceState|openRoute)$/;
const network = /^(fetch|XMLHttpRequest|WebSocket|sendBeacon|request)$/;

function uiStatus(node) {
	if (node?.type === "ConditionalExpression")
		return uiStatus(node.consequent) && uiStatus(node.alternate);
	return ["loading", "success", "error", "idle", "pending"].includes(node?.value);
}

function root(node) {
	let value = node;
	while (value?.object) value = value.object;
	return value?.name;
}

export function checkEffects(item, issue) {
	const aliases = new Map(),
		stores = new Set();
	for (const { names, to } of item.refs)
		for (const { name, local, typeOnly } of names) {
			if (typeOnly) continue;
			aliases.set(local, name);
			if (to?.role === "storages" || to?.role === "features") stores.add(local);
		}
	const { role, file } = item;
	for (const node of item.body)
		visit(node, (n) => {
			const line = n.loc.start.line;
			if (n.type === "JSXElement" || n.type === "JSXFragment")
				issue(file, "Вынесите JSX в View.", line);
			const callee = n.callee;
			const method = identifier(callee?.property) ?? aliases.get(callee?.name) ?? callee?.name;
			const object = root(callee);
			if (callee) {
				if (
					role === "storages" &&
					(network.test(method) || ["axios", "http", "api", "backend"].includes(object))
				)
					issue(file, "Запрос к серверу перенесите в task через lib.", line);
				if (
					["utils", "tasks", "storages"].includes(role) &&
					(notification.test(method) ||
						notification.test(object) ||
						navigation.test(method) ||
						(["router", "history", "location"].includes(object) &&
							/^(push|replace|assign|back)$/.test(method)))
				)
					issue(file, "Уведомления и навигацию оставьте в presenter.", line);
				if (role === "tasks" && (hook(method) || method === "subscribe"))
					issue(file, "Вызов hook или подписку перенесите в presenter.", line);
			}
			const write =
				n.type === "AssignmentExpression"
					? n.left
					: n.type === "UpdateExpression" || n.operator === "delete"
						? n.argument
						: mutation.test(method)
							? callee?.object
							: null;
			if (!write) return;
			const field = identifier(write.property);
			const indicator = loading.test(field) || (field === "status" && uiStatus(n.right));
			const storage =
				stores.has(root(write)) ||
				/Storage$/.test(root(write)) ||
				(role === "storages" && write.object?.type === "ThisExpression");
			if (role === "tasks" && (indicator || root(write) === "location" || field === "location"))
				issue(file, "Навигацию и управление загрузкой перенесите в presenter.", line);
			if (!storage) return;
			if (role === "tasks" && n.type === "AssignmentExpression" && n.operator === "=") return;
			if (["logic", "presenter"].includes(role) && indicator) return;
			issue(file, "Изменяйте бизнес-данные присваиванием в task.", line);
		});
}
