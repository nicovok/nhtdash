import type { FC } from "react";
import { CalendarModule } from "@kiosk/modules/calendar";
import { DeadlinesModule } from "@kiosk/modules/deadlines";
import { HealthModule } from "@kiosk/modules/health";
import { WeatherModule } from "@kiosk/modules/weather";

type Screen = { id: string; component: FC; durationMs: number };

const SCREENS: Screen[] = [
    { id: "calendar", component: CalendarModule, durationMs: 20_000 },
    { id: "deadlines", component: DeadlinesModule, durationMs: 15_000 },
    { id: "weather", component: WeatherModule, durationMs: 10_000 },
    { id: "health", component: HealthModule, durationMs: 30_000 },
];

export { SCREENS, type Screen };
