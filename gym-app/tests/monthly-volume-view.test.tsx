import { fireEvent, render, screen } from "@testing-library/react-native";
import { MonthlyVolume } from "@/components/monthly-volume";

test("troca de ficha, consulta tabela e navega até um mês vazio", async () => {
	await render(
		<MonthlyVolume
			now={new Date(2026, 10, 1)}
			sheets={[
				{ id: 1, name: "Costas" },
				{ id: 2, name: "Pernas" },
			]}
			entries={[
				{ date: "2026-11-10", sheetId: 1, volume: 50 },
				{ date: "2026-11-10", sheetId: 2, volume: 100 },
			]}
		/>,
	);
	expect(screen.getByLabelText("Dia 10: 50 kg × repetições")).toBeOnTheScreen();
	await fireEvent.press(screen.getByRole("button", { name: "Próxima ficha" }));
	expect(
		screen.getByLabelText("Dia 10: 100 kg × repetições"),
	).toBeOnTheScreen();
	await fireEvent.press(screen.getByRole("button", { name: "Mês anterior" }));
	expect(screen.getByText("outubro de 2026")).toBeOnTheScreen();
	expect(
		screen.getByText("Nenhum treino para esta ficha no mês."),
	).toBeOnTheScreen();
	await fireEvent.press(screen.getByRole("button", { name: "Próximo mês" }));
	expect(
		screen.getByLabelText("Dia 10: 100 kg × repetições"),
	).toBeOnTheScreen();
});

test("preserva o mês escolhido quando a data atual passa para o mês seguinte", async () => {
	const sheets = [{ id: 1, name: "Costas" }];
	const entries = [{ date: "2026-10-10", sheetId: 1, volume: 50 }];
	const view = await render(
		<MonthlyVolume
			now={new Date(2026, 10, 30)}
			sheets={sheets}
			entries={entries}
		/>,
	);
	await fireEvent.press(screen.getByRole("button", { name: "Mês anterior" }));
	await view.rerender(
		<MonthlyVolume
			now={new Date(2026, 11, 1)}
			sheets={sheets}
			entries={entries}
		/>,
	);
	expect(screen.getByText("outubro de 2026")).toBeOnTheScreen();
	expect(screen.getByLabelText("Dia 10: 50 kg × repetições")).toBeOnTheScreen();
});
