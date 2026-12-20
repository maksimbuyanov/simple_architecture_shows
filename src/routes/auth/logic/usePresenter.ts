import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

import { usePageView } from "~/logic/usePageView";
import { userStorage } from "~/features/session";

import { login } from "./tasks/login";

/** Форма входа: одно поле email, без пароля и регистрации */
export const usePresenter = () => {
	usePageView("/login", "Вход");
	const user = userStorage.useUser();
	const navigate = useNavigate();
	const [email, setEmail] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [submitting, setSubmitting] = useState(false);

	useEffect(() => {
		if (user) {
			navigate("/", { replace: true });
		}
	}, [user, navigate]);

	const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (submitting) {
			return;
		}

		setSubmitting(true);
		setError(null);
		try {
			const result = await login(email);
			if (!result.ok) {
				setError(result.error.message);
			}
		} finally {
			setSubmitting(false);
		}
	};

	return {
		email,
		error,
		submitting,
		onChangeEmail: (value: string) => setEmail(value),
		onSubmit,
	};
};
