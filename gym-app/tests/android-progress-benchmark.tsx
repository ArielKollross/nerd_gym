import { Profiler, type ProfilerOnRenderCallback, useState } from "react";
import { Button, ScrollView, Text } from "react-native";
import { ActivityHeatmap } from "@/components/activity-heatmap";
import { MonthlyVolume } from "@/components/monthly-volume";
import { localDateKey } from "@/utils/activity";

const year = 2028;
const now = new Date(year, 0, 1);
const sheets = [{ id: 1, name: "Ficha de teste" }];
const entries = Array.from({ length: 366 }, (_, index) => ({
	date: localDateKey(new Date(year, 0, index + 1)),
	sheetId: 1,
	volume: 80 + index,
}));
const counts = entries.map(() => 2);

const measure: ProfilerOnRenderCallback = (
	id,
	phase,
	_actual,
	_base,
	started,
) => {
	if (id === "Mês" && phase === "mount") return;
	requestAnimationFrame(() =>
		requestAnimationFrame(() => {
			console.info(
				`Progresso desempenho: ${id} ${Math.round(performance.now() - started)} ms; 366 dias, 732 sessões em uma ficha`,
			);
		}),
	);
};

function GradeBenchmark() {
	const [showGrid, setShowGrid] = useState(false);
	return (
		<>
			<Button
				title="Medir grade anual"
				onPress={() => setShowGrid((shown) => !shown)}
			/>
			{showGrid ? (
				<Profiler id="Grade" onRender={measure}>
					<ActivityHeatmap year={year} values={counts} />
				</Profiler>
			) : null}
		</>
	);
}

export function AndroidProgressBenchmark({ onBack }: { onBack: () => void }) {
	return (
		<ScrollView contentContainerStyle={{ padding: 24, paddingTop: 64 }}>
			<Button title="Voltar à integração" onPress={onBack} />
			<GradeBenchmark />
			<Text>Use os botões de mês para medir a atualização do gráfico.</Text>
			<Profiler id="Mês" onRender={measure}>
				<MonthlyVolume sheets={sheets} entries={entries} now={now} />
			</Profiler>
		</ScrollView>
	);
}
