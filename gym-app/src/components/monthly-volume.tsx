import { useMemo, useState } from "react";
import { View } from "react-native";
import Svg, { Line, Rect } from "react-native-svg";
import { useTheme } from "@/hooks/use-theme";
import {
	localDateKey,
	monthlyVolume,
	type VolumeEntry,
} from "@/utils/activity";
import { Button } from "./button";
import { AppText, SectionHeading } from "./typography";

type Sheet = { id: number; name: string };
const monthLabel = new Intl.DateTimeFormat("pt-BR", {
	month: "long",
	year: "numeric",
});
const volumeLabel = new Intl.NumberFormat("pt-BR", {
	maximumFractionDigits: 4,
});

export function MonthlyVolume({
	sheets,
	entries,
	now = new Date(),
}: {
	sheets: readonly Sheet[];
	entries: readonly VolumeEntry[];
	now?: Date;
}) {
	const theme = useTheme();
	const [selectedMonth, setSelectedMonth] = useState<number>();
	const [selectedId, setSelectedId] = useState<number>();
	const currentMonthIndex = now.getFullYear() * 12 + now.getMonth();
	const monthIndex = selectedMonth ?? currentMonthIndex;
	const currentMonth = new Date(
		Math.floor(monthIndex / 12),
		monthIndex % 12,
		1,
	);
	function changeMonth(offset: number) {
		setSelectedMonth((previous) => (previous ?? currentMonthIndex) + offset);
	}
	const month = localDateKey(currentMonth).slice(0, 7);
	const sheetIndex = Math.max(
		0,
		sheets.findIndex((sheet) => sheet.id === selectedId),
	);
	const sheet = sheets[sheetIndex];
	const sheetId = sheet?.id;
	const values = useMemo(
		() => monthlyVolume(entries, month, sheetId),
		[entries, month, sheetId],
	);
	const dayCount = new Date(
		currentMonth.getFullYear(),
		currentMonth.getMonth() + 1,
		0,
	).getDate();
	const maxVolume = Math.max(1, ...values.map(({ volume }) => volume));
	const barWidth = 280 / dayCount;

	return (
		<View
			className="gap-4 rounded-2xl p-4"
			style={{
				backgroundColor: theme.surface,
				borderWidth: 1,
				borderColor: theme.line,
			}}
		>
			<SectionHeading title="Volume mensal por ficha" />
			{sheet ? (
				<>
					<AppText accessibilityLiveRegion="polite">
						Ficha: {sheet.name}
					</AppText>
					{sheets.length > 1 ? (
						<View className="flex-row flex-wrap justify-between gap-2">
							<Button
								label="Ficha anterior"
								variant="secondary"
								disabled={sheetIndex === 0}
								onPress={() => setSelectedId(sheets[sheetIndex - 1].id)}
							/>
							<Button
								label="Próxima ficha"
								variant="secondary"
								disabled={sheetIndex >= sheets.length - 1}
								onPress={() => setSelectedId(sheets[sheetIndex + 1].id)}
							/>
						</View>
					) : null}
				</>
			) : (
				<AppText muted>Nenhuma ficha disponível.</AppText>
			)}
			<AppText accessibilityLiveRegion="polite">
				{monthLabel.format(currentMonth)}
			</AppText>
			<View className="flex-row flex-wrap justify-between gap-2">
				<Button
					label="Mês anterior"
					variant="secondary"
					onPress={() => changeMonth(-1)}
				/>
				<Button
					label="Próximo mês"
					variant="secondary"
					onPress={() => changeMonth(1)}
				/>
			</View>
			{values.length ? (
				<>
					<AppText variant="meta" muted>
						Volume (kg × repetições)
					</AppText>
					<AppText variant="meta" muted>
						{volumeLabel.format(maxVolume)}
					</AppText>
					<Svg
						width="100%"
						height={140}
						viewBox="0 0 280 140"
						preserveAspectRatio="none"
						aria-hidden
					>
						<Line x1={0} y1={0} x2={0} y2={138} stroke={theme.ink} />
						<Line x1={0} y1={138} x2={280} y2={138} stroke={theme.ink} />
						{values.map(({ day, volume }) => {
							const height = (volume / maxVolume) * 134;
							return (
								<Rect
									key={day}
									x={(day - 1) * barWidth + 1}
									y={138 - height}
									width={barWidth - 2}
									height={height}
									fill={theme.activityMultiple}
								/>
							);
						})}
					</Svg>
					<View className="flex-row justify-between">
						<AppText variant="meta" muted>
							1
						</AppText>
						<AppText variant="meta" muted>
							Dia do mês
						</AppText>
						<AppText variant="meta" muted>
							{dayCount}
						</AppText>
					</View>
					<View className="gap-1">
						<AppText accessibilityRole="header">
							Dia · Volume (kg × repetições)
						</AppText>
						{values.map(({ day, volume }) => (
							<AppText
								key={day}
								accessibilityLabel={`Dia ${day}: ${volumeLabel.format(volume)} kg × repetições`}
							>
								{day} · {volumeLabel.format(volume)}
							</AppText>
						))}
					</View>
				</>
			) : (
				<AppText muted accessibilityLiveRegion="polite">
					Nenhum treino para esta ficha no mês.
				</AppText>
			)}
		</View>
	);
}
