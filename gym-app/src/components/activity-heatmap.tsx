import { useMemo, useRef, useState } from "react";
import {
	AccessibilityInfo,
	FlatList,
	Platform,
	Pressable,
	StyleSheet,
	useWindowDimensions,
	View,
} from "react-native";
import { useTheme } from "@/hooks/use-theme";
import {
	type ActivityDay,
	type ActivityLevel,
	createActivityWeeks,
} from "@/utils/activity";
import { Button } from "./button";
import { AppText } from "./typography";

const months = [
	"Jan",
	"Fev",
	"Mar",
	"Abr",
	"Mai",
	"Jun",
	"Jul",
	"Ago",
	"Set",
	"Out",
	"Nov",
	"Dez",
];
const weekWidth = 16;
type ActivityWeek = (ActivityDay | null)[];
const emptyCounts: readonly number[] = [];

function dayDetail(day: ActivityDay) {
	return `${day.date} · ${day.count} ${day.count === 1 ? "treino" : "treinos"}`;
}
const levels = [0, 1, 2] as const satisfies readonly ActivityLevel[];
const weekdays = [
	"domingo",
	"segunda",
	"terça",
	"quarta",
	"quinta",
	"sexta",
	"sábado",
];

export function ActivityHeatmap({
	year = new Date().getFullYear(),
	values = emptyCounts,
}: {
	year?: number;
	values?: readonly number[];
}) {
	const theme = useTheme();
	const weeksList = useRef<FlatList<ActivityWeek>>(null);
	const { width } = useWindowDimensions();
	const initialWeekCount = Math.ceil(Math.min(width, 720) / weekWidth);
	const weeks = useMemo(
		() => createActivityWeeks(year, values),
		[year, values],
	);
	const [selectedDate, setSelected] = useState<string | null>(null);
	const days = useMemo(
		() => weeks.flat().filter((day): day is ActivityDay => day !== null),
		[weeks],
	);
	const selectedIndex = days.findIndex((day) => day.date === selectedDate);
	const selected = days[selectedIndex];
	const palette = [
		theme.surfaceSelected,
		theme.activitySingle,
		theme.activityMultiple,
	];
	function selectAdjacent(index: number) {
		const day = days[index];
		if (!day) return;
		setSelected(day.date);
		const firstDayOffset = weeks[0].findIndex(Boolean);
		weeksList.current?.scrollToIndex({
			index: Math.floor((index + firstDayOffset) / 7),
			viewPosition: 0.5,
		});
		if (Platform.OS === "ios")
			AccessibilityInfo.announceForAccessibility(dayDetail(day));
	}
	return (
		<View className="gap-3">
			<FlatList
				ref={weeksList}
				horizontal
				data={weeks}
				accessibilityLabel={`Calendário de ${year}; deslize para consultar os dias`}
				initialNumToRender={initialWeekCount}
				maxToRenderPerBatch={8}
				windowSize={3}
				contentContainerStyle={styles.calendar}
				getItemLayout={(_data, index) => ({
					length: weekWidth,
					offset: index * weekWidth,
					index,
				})}
				keyExtractor={(week, index) =>
					week.find(Boolean)?.date ?? String(index)
				}
				renderItem={({ item: week }) => {
					const monthStart = week.find((day) => day?.day === 1);
					return (
						<View style={styles.week}>
							<View style={styles.monthLabel}>
								{monthStart ? (
									<AppText variant="meta" muted style={styles.monthText}>
										{months[monthStart.month]}
									</AppText>
								) : null}
							</View>
							{week.map((day, dayIndex) => {
								if (!day)
									return (
										<View key={weekdays[dayIndex]} style={styles.square} />
									);
								const isSelected = selectedDate === day.date;
								return (
									<Pressable
										key={day.date}
										cssInterop={false}
										accessibilityRole="button"
										accessibilityLabel={dayDetail(day)}
										accessibilityState={{ selected: isSelected }}
										onPress={() => setSelected(day.date)}
										style={({ pressed }) => [
											styles.square,
											{
												backgroundColor: palette[day.level],
												borderColor: isSelected ? theme.ink : theme.line,
												borderWidth: isSelected ? 2 : 0.5,
											},
											pressed && styles.pressed,
										]}
									/>
								);
							})}
						</View>
					);
				}}
			/>
			<View
				className="flex-row flex-wrap items-center justify-end gap-1"
				accessibilityLabel="Legenda: sem atividade, cor neutra; 1 atividade, verde claro; 2 ou mais atividades, verde escuro"
				accessible
			>
				<AppText variant="meta" muted>
					Menos
				</AppText>
				{levels.map((level) => (
					<View
						key={level}
						style={{
							width: 14,
							height: 14,
							borderRadius: 3,
							backgroundColor: palette[level],
							borderWidth: 0.5,
							borderColor: theme.line,
						}}
					/>
				))}
				<AppText variant="meta" muted>
					Mais
				</AppText>
			</View>
			<AppText variant="meta" muted accessibilityLiveRegion="polite">
				{selected ? dayDetail(selected) : "Selecione um dia para consultar."}
			</AppText>
			<View className="flex-row items-center justify-between gap-2">
				<Button
					variant="secondary"
					label="Dia anterior"
					disabled={selectedIndex <= 0}
					onPress={() => selectAdjacent(selectedIndex - 1)}
				/>
				<Button
					variant="secondary"
					label="Próximo dia"
					disabled={days.length === 0 || selectedIndex === days.length - 1}
					onPress={() => selectAdjacent(selectedIndex + 1)}
				/>
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	calendar: { paddingBottom: 4 },
	week: { width: weekWidth, gap: 4 },
	monthLabel: { height: 24, overflow: "visible", zIndex: 1 },
	monthText: { width: 42, fontSize: 10 },
	square: { height: 12, width: 12, borderRadius: 3 },
	pressed: { opacity: 0.5 },
});
