import { useMemo, useState } from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ActivityHeatmap } from "@/components/activity-heatmap";
import { AdBanner } from "@/components/ad-banner";
import { Button } from "@/components/button";
import { MonthlyVolume } from "@/components/monthly-volume";
import {
	ActivityCard,
	MilestoneCard,
	ProgressContent,
	ProgressHero,
} from "@/components/progress";
import { AppText, SectionHeading } from "@/components/typography";
import { useWorkouts } from "@/contexts/workouts";
import { useProgressDate } from "@/hooks/use-progress-date";
import { useTheme } from "@/hooks/use-theme";
import type { AccountStatus } from "@/types/workout";
import { progressMetrics } from "@/utils/activity";

export function ProgressScreen({
	accountStatus = "logged-out",
}: {
	accountStatus?: AccountStatus;
}) {
	const theme = useTheme();
	const today = useProgressDate();
	const { workouts, progress } = useWorkouts();
	const [selectedYear, setYear] = useState<number>();
	const year = selectedYear ?? today.getFullYear();
	const metrics = useMemo(
		() => progressMetrics(progress.entries, today, year),
		[progress.entries, today, year],
	);
	const sheets = useMemo(() => {
		const available = new Map(
			workouts.map(({ id, name }) => [id, { id, name }]),
		);
		for (const { sheetId, sheetName } of progress.entries) {
			if (!available.has(sheetId))
				available.set(sheetId, { id: sheetId, name: sheetName });
		}
		return [...available.values()];
	}, [progress.entries, workouts]);
	const trend =
		metrics.trend === null
			? undefined
			: `${metrics.trend > 0 ? "+" : ""}${metrics.trend}% frente ao mesmo período do ano anterior`;
	return (
		<SafeAreaView
			edges={["left", "right"]}
			className="flex-1"
			style={{ backgroundColor: theme.surfaceMuted }}
		>
			<ScrollView
				style={{ flex: 1 }}
				contentContainerStyle={{ alignItems: "center", flexGrow: 1 }}
			>
				<View
					className="gap-5 px-5 py-7"
					style={{
						width: "100%",
						maxWidth: 720,
						flex: 1,
						backgroundColor: theme.paper,
					}}
				>
					<SectionHeading
						eyebrow="CONSISTÊNCIA"
						title="Seu progresso"
						subtitle="Cada quadrado conta uma parte da sua história."
					/>
					<ProgressContent>
						<ProgressHero
							metrics={[
								{ label: `TREINOS EM ${year}`, value: metrics.annual },
								{
									label: "MELHOR SEQUÊNCIA",
									value: metrics.bestStreak,
									unit: metrics.bestStreak === 1 ? "dia" : "dias",
								},
							]}
						/>
						<ActivityCard trend={trend}>
							<View className="flex-row flex-wrap items-center justify-between gap-2">
								<Button
									label="Ano anterior"
									variant="secondary"
									disabled={year <= 1900}
									onPress={() => setYear(year - 1)}
								/>
								<AppText accessibilityLiveRegion="polite">{year}</AppText>
								<Button
									label="Próximo ano"
									variant="secondary"
									disabled={year >= 9999}
									onPress={() => setYear(year + 1)}
								/>
							</View>

							<ActivityHeatmap key={year} year={year} values={metrics.counts} />
						</ActivityCard>
						<MonthlyVolume
							sheets={sheets}
							entries={progress.entries}
							now={today}
						/>
						<MilestoneCard
							title={`${metrics.milestone} treinos em ${year}`}
							description={`Treinos restantes: ${metrics.milestone - metrics.annual}.`}
							progress={Math.floor((metrics.annual / metrics.milestone) * 100)}
						/>
					</ProgressContent>
					{accountStatus !== "premium" ? <AdBanner variant="progress" /> : null}
				</View>
			</ScrollView>
		</SafeAreaView>
	);
}
