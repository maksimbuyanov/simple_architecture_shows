import { Container, Text, Title } from "@mantine/core";

export function HomePage() {
	return (
		<Container py="xl">
			<Title order={1}>Simple Arch</Title>
			<Text c="dimmed" mt="md">
				SPA на React 19 + React Router + Mantine
			</Text>
		</Container>
	);
}
