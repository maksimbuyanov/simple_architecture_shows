import { cleanStorages } from "./clean-storages";
import { endSession } from "./end-session";

/**
 * Выход — одно бизнес-действие для пользователя, но несколько шагов:
 * закрыть сессию на backend и очистить клиентские сторы.
 * Навигацию после выхода делает презентер: это не дело task.
 */
export const logout = async (): Promise<void> => {
	try {
		await endSession();
	} finally {
		cleanStorages();
	}
};
