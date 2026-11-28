import {
	Button,
	Center,
	Paper,
	Stack,
	Text,
	TextInput,
	Title,
} from "@mantine/core";
import { Link } from "react-router";

import { usePresenter } from "./logic/usePresenter";

export function LoginPage() {
	const { email, error, submitting, onChangeEmail, onSubmit } = usePresenter();

	return (
		<Center mih="100vh" px="md">
			<Paper withBorder shadow="sm" p="xl" radius="md" w={380}>
				<form onSubmit={onSubmit}>
					<Stack gap="md">
						<Title order={2}>Вход</Title>
						<Text size="sm" c="dimmed">
							Введите email — пароль и регистрация не нужны.
						</Text>
						<TextInput
							label="Email"
							name="email"
							type="email"
							autoComplete="email"
							inputMode="email"
							autoCapitalize="none"
							autoCorrect="off"
							spellCheck={false}
							placeholder="you@example.com"
							required
							disabled={submitting}
							value={email}
							error={error}
							onChange={(event) => onChangeEmail(event.currentTarget.value)}
						/>
						<Button type="submit" loading={submitting}>
							Войти
						</Button>
						<Button component={Link} to="/" variant="subtle">
							Продолжить без входа
						</Button>
					</Stack>
				</form>
			</Paper>
		</Center>
	);
}
