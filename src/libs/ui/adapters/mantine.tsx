import { MantineProvider, type MantineThemeOverride } from "@mantine/core";
import "@mantine/core/styles.css";
import type { ReactNode } from "react";

import { defaultUiTheme, type UiTheme } from "../core/theme";

export {
	ActionIcon,
	Alert,
	Badge,
	Box,
	Button,
	Card,
	Center,
	Checkbox,
	Chip,
	CloseButton,
	Container,
	Drawer,
	Group,
	Image,
	Loader,
	Pagination,
	Paper,
	Select,
	SimpleGrid,
	Stack,
	Table,
	Text,
	TextInput,
	Title,
	Tooltip,
} from "@mantine/core";

const toMantineTheme = (theme: UiTheme): MantineThemeOverride => ({
	primaryColor: theme.primaryColor,
});

export const UiProvider = ({
	theme = defaultUiTheme,
	children,
}: {
	theme?: UiTheme;
	children: ReactNode;
}) => (
	<MantineProvider theme={toMantineTheme(theme)}>{children}</MantineProvider>
);
