import { fireEvent, render, screen } from "@testing-library/react-native";
import { ActivityHeatmap } from "@/components/activity-heatmap";

test("consulta a contagem exata e navega entre dias com botões", async () => {
	await render(<ActivityHeatmap year={2028} values={[3, 1]} />);
	await fireEvent.press(
		screen.getByRole("button", { name: "2028-01-01 · 3 treinos" }),
	);
	expect(screen.getByText("2028-01-01 · 3 treinos")).toBeOnTheScreen();
	await fireEvent.press(screen.getByRole("button", { name: "Próximo dia" }));
	expect(screen.getByText("2028-01-02 · 1 treino")).toBeOnTheScreen();
	expect(
		screen.getByRole("button", { name: "2028-02-29 · 0 treinos" }),
	).toBeOnTheScreen();
});
