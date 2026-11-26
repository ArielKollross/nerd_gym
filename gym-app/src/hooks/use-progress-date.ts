import { useEffect, useState } from "react";
import { AppState } from "react-native";
import { localDateKey } from "@/utils/activity";

function readLocalDate() {
	const date = new Date();
	return { date, key: localDateKey(date) };
}

export function useProgressDate() {
	const [today, setToday] = useState(readLocalDate);
	useEffect(() => {
		const refresh = () => {
			const now = readLocalDate();
			setToday((previous) => (previous.key === now.key ? previous : now));
		};
		const subscription = AppState.addEventListener("change", (state) => {
			if (state === "active") refresh();
		});
		const interval = setInterval(refresh, 30_000);
		return () => {
			subscription.remove();
			clearInterval(interval);
		};
	}, []);
	return today.date;
}
