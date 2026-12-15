import { useEffect } from "react";

import { backendClient } from "~/libs/backend-client";

import { routeServerMessage } from "./tasks/route-server-message";

/** Подписка на push-сообщения backend и передача их в task маршрутизации */
export const usePresenter = () => {
	useEffect(
		() => backendClient.onMessage((message) => routeServerMessage(message)),
		[],
	);
};
