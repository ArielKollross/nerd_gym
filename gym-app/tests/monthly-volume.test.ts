import { monthlyVolume } from "@/utils/activity";

const entries = [
	{ date: "2026-11-01", sheetId: 1, volume: 30 },
	{ date: "2026-11-01", sheetId: 1, volume: 20 },
	{ date: "2026-11-01", sheetId: 2, volume: 99 },
	{ date: "2026-12-01", sheetId: 1, volume: 999 },
];

test("soma o volume de sessões da mesma ficha e dia", () => {
	expect(monthlyVolume(entries, "2026-11", 1)).toEqual([
		{ day: 1, volume: 50 },
	]);
});

test("filtra o volume por ficha", () => {
	expect(monthlyVolume(entries, "2026-11", 2)).toEqual([
		{ day: 1, volume: 99 },
	]);
});

test("retorna valores vazios se a ficha não foi realizada no mês", () => {
	expect(monthlyVolume(entries, "2026-10", 1)).toEqual([]);
});
