import { createActivityWeeks, progressMetrics } from "@/utils/activity";

test.each([
	[2026, 365],
	[2028, 366],
])("preenche todos os %i dias do ano", (year, days) => {
	const cells = createActivityWeeks(year, []).flat();
	const dates = cells.filter((day) => day !== null);
	expect(dates).toHaveLength(days);
	expect(dates.at(0)?.date).toBe(`${year}-01-01`);
	expect(dates.at(-1)?.date).toBe(`${year}-12-31`);
	expect(cells.indexOf(dates[0])).toBe(
		new Date(Date.UTC(year, 0, 1)).getUTCDay(),
	);
	expect(cells.length % 7).toBe(0);
	expect(cells.filter((day) => day === null).length).toBe(cells.length - days);
});

test("preserva a contagem exata acima do limite da escala", () => {
	const values: number[] = [0, 1, 2, 3];
	const days = createActivityWeeks(2026, values).flat().filter(Boolean);
	expect(days.slice(0, 4).map((day) => day?.level)).toEqual([0, 1, 2, 2]);
	expect(days[3]).toMatchObject({ count: 3 });
});

test("soma sessões e conta cada dia uma vez nas sequências, inclusive na virada do ano", () => {
	const entries = [
		{ date: "2025-12-31", count: 1 },
		{ date: "2026-01-01", count: 2 },
		{ date: "2026-01-01", count: 1 },
		{ date: "2026-01-02", count: 1 },
	];
	expect(progressMetrics(entries, new Date(2026, 0, 3), 2026)).toMatchObject({
		annual: 4,
		monthly: 4,
		currentStreak: 3,
		bestStreak: 3,
		milestone: 100,
		trend: null,
	});
});

test("calcula o próximo múltiplo de 100 e compara o mesmo intervalo do ano anterior", () => {
	const entries = [
		{ date: "2025-01-02", count: 50 },
		{ date: "2025-02-01", count: 500 },
		{ date: "2026-01-02", count: 100 },
		{ date: "2026-02-01", count: 50 },
	];
	expect(progressMetrics(entries, new Date(2026, 0, 3), 2026)).toMatchObject({
		annual: 150,
		monthly: 100,
		milestone: 200,
		trend: 100,
	});
});
