export type ActivityLevel = 0 | 1 | 2;
export type ActivityDay = {
	date: string;
	month: number;
	day: number;
	level: ActivityLevel;
	count: number;
};

/** UTC evita deslocamentos de data por fuso ou horário de verão. */
export function createActivityWeeks(
	year: number,
	counts: readonly number[],
): (ActivityDay | null)[][] {
	const offset = new Date(Date.UTC(year, 0, 1)).getUTCDay();
	const cells: (ActivityDay | null)[] = Array(offset).fill(null);
	for (let i = 0; i < 366; i++) {
		const date = new Date(Date.UTC(year, 0, i + 1));
		if (date.getUTCFullYear() !== year) break;
		const count = counts[i] ?? 0;
		cells.push({
			date: date.toISOString().slice(0, 10),
			month: date.getUTCMonth(),
			day: date.getUTCDate(),
			level: count >= 2 ? 2 : count === 1 ? 1 : 0,
			count,
		});
	}
	while (cells.length % 7) cells.push(null);
	return Array.from({ length: cells.length / 7 }, (_, i) =>
		cells.slice(i * 7, i * 7 + 7),
	);
}

export function localDateKey(date: Date): string {
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");
	return `${String(date.getFullYear()).padStart(4, "0")}-${month}-${day}`;
}

export type VolumeEntry = { date: string; sheetId: number; volume: number };

export function monthlyVolume(
	entries: readonly VolumeEntry[],
	month: string,
	sheetId: number | undefined,
) {
	const totals = new Map<number, number>();
	for (const entry of entries) {
		if (entry.sheetId !== sheetId || entry.date.slice(0, 7) !== month) continue;
		const day = Number(entry.date.slice(8));
		totals.set(day, (totals.get(day) ?? 0) + entry.volume);
	}
	return [...totals]
		.sort(([first], [second]) => first - second)
		.map(([day, volume]) => ({ day, volume }));
}

type DailyCount = { date: string; count: number };
const dayMilliseconds = 86_400_000;

export function progressMetrics(
	entries: readonly DailyCount[],
	now: Date,
	year: number,
) {
	const today = localDateKey(now);
	const yearStart = `${year}-01-01`;
	const previousYearStart = `${year - 1}-01-01`;
	const previousYearMonthEnd = new Date(
		year - 1,
		now.getMonth() + 1,
		0,
	).getDate();
	const previousCutoff = localDateKey(
		new Date(
			year - 1,
			now.getMonth(),
			Math.min(now.getDate(), previousYearMonthEnd),
		),
	);
	const dates = new Set<string>();
	const counts: number[] = [];
	let annual = 0;
	let monthly = 0;
	let yearToDate = 0;
	let previousYearToDate = 0;
	for (const { date, count } of entries) {
		if (count <= 0) continue;
		if (date <= today) dates.add(date);
		if (date.startsWith(today.slice(0, 7))) monthly += count;
		if (date >= previousYearStart && date <= previousCutoff)
			previousYearToDate += count;
		if (date.slice(0, 4) !== yearStart.slice(0, 4)) continue;
		const index = (Date.parse(date) - Date.parse(yearStart)) / dayMilliseconds;
		counts[index] = (counts[index] ?? 0) + count;
		annual += count;
		if (date <= today) yearToDate += count;
	}

	let bestStreak = 0;
	let streak = 0;
	let previousDay = Number.NEGATIVE_INFINITY;
	for (const date of [...dates].sort()) {
		const day = Date.parse(date);
		streak = day - previousDay === dayMilliseconds ? streak + 1 : 1;
		bestStreak = Math.max(bestStreak, streak);
		previousDay = day;
	}
	return {
		counts,
		annual,
		monthly,
		bestStreak,
		currentStreak:
			Date.parse(today) - previousDay <= dayMilliseconds ? streak : 0,
		milestone: (Math.floor(annual / 100) + 1) * 100,
		trend:
			year === now.getFullYear() && previousYearToDate > 0
				? Math.round(
						((yearToDate - previousYearToDate) / previousYearToDate) * 100,
					)
				: null,
	};
}
