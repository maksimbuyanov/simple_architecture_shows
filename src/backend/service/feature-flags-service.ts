import type {
	FeatureFlag,
	FeatureFlagGroup,
	FeatureFlagSetting,
	FeatureFlagValue,
	SetFeatureFlagParams,
	User,
} from "../contract/entities";
import { FEATURE_FLAG_GROUPS } from "../contract/entities";
import { BackendError } from "../contract/errors";
import {
	ADMIN_EMAIL,
	IS_ADMIN_FLAG,
	SHOWS_CARD_STYLE_FLAG,
	SHOWS_FAVORITES_OPTIMISTIC_FLAG,
} from "../contract/feature-flags";
import { getFlagRecord, putFlagRecord } from "../repository/flags-repository";
import { getCurrentUser } from "./auth-service";

/**
 * Фича-флаги: реестр настраиваемых флагов и значения по аудиториям.
 * Значения хранятся в IndexedDB, поэтому переживают перезапуск Service Worker
 * и общие для всех вкладок и пользователей.
 */

interface FlagDefinition {
	name: string;
	options: readonly FeatureFlagValue[];
	defaultValue: FeatureFlagValue;
}

const FLAG_REGISTRY: readonly FlagDefinition[] = [
	{
		name: SHOWS_CARD_STYLE_FLAG,
		options: ["classic", "poster"],
		defaultValue: "classic",
	},
	{
		name: SHOWS_FAVORITES_OPTIMISTIC_FLAG,
		options: ["off", "on"],
		defaultValue: "off",
	},
];

function defaultValues(
	definition: FlagDefinition,
): Record<FeatureFlagGroup, FeatureFlagValue> {
	return {
		authenticated: definition.defaultValue,
		guest: definition.defaultValue,
	};
}

async function getValues(
	definition: FlagDefinition,
): Promise<Record<FeatureFlagGroup, FeatureFlagValue>> {
	const record = await getFlagRecord(definition.name);
	return {
		...defaultValues(definition),
		...(record?.values ?? {}),
	};
}

function getUserGroup(user: User | null): FeatureFlagGroup {
	return user ? "authenticated" : "guest";
}

function requireAdmin(user: User | null): void {
	if (!user || user.email !== ADMIN_EMAIL) {
		throw new BackendError(
			"UNAUTHORIZED",
			"Управлять флагами может только администратор",
		);
	}
}

/**
 * Публичное состояние флагов для текущего пользователя.
 * Без options и без admin.editFlags: на клиенте только имя и значение.
 */
export async function listFlags(): Promise<FeatureFlag[]> {
	const user = await getCurrentUser();
	const group = getUserGroup(user);

	const flags = await Promise.all(
		FLAG_REGISTRY.map(async (definition) => ({
			name: definition.name,
			value: (await getValues(definition))[group],
		})),
	);

	if (user) {
		flags.push({ name: IS_ADMIN_FLAG, value: user.email === ADMIN_EMAIL });
	}

	return flags;
}

/** Настройки для админки: опции и значения по всем аудиториям */
export async function getFlagSettings(): Promise<FeatureFlagSetting[]> {
	requireAdmin(await getCurrentUser());

	return Promise.all(
		FLAG_REGISTRY.map(async (definition) => ({
			name: definition.name,
			options: definition.options,
			values: await getValues(definition),
		})),
	);
}

/** Сменить значение флага для аудитории; доступно только админу */
export async function setFlag(
	params: SetFeatureFlagParams,
): Promise<FeatureFlagSetting> {
	requireAdmin(await getCurrentUser());

	const definition = FLAG_REGISTRY.find((flag) => flag.name === params.name);
	if (!definition) {
		throw new BackendError("BAD_REQUEST", `Неизвестный флаг: ${params.name}`);
	}
	if (!FEATURE_FLAG_GROUPS.includes(params.group)) {
		throw new BackendError(
			"BAD_REQUEST",
			`Неизвестная группа: ${params.group}`,
		);
	}
	if (!definition.options.includes(params.value)) {
		throw new BackendError(
			"BAD_REQUEST",
			`Недопустимое значение «${String(params.value)}» для флага ${params.name}`,
		);
	}

	const record = await getFlagRecord(definition.name);
	const values: Record<FeatureFlagGroup, FeatureFlagValue> = {
		...defaultValues(definition),
		...(record?.values ?? {}),
		[params.group]: params.value,
	};
	await putFlagRecord({ name: definition.name, values });

	return { name: definition.name, options: definition.options, values };
}
