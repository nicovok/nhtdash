import { createCache } from "@/cache";
import type { AppModule } from "@modules/types";

type CalendarEvent = {
    id: string;
    title: string;
    start: string;
    end: string;
};

const MOCK_TITLES = [
    "Réunion d'équipe",
    "Point client",
    "Déploiement",
    "Revue de sprint",
    "Formation",
    "Maintenance serveur",
    "Appel fournisseur",
    "Démo produit",
];

function seededRandom(seed: number) {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function mockEventsForDay(day: Date): CalendarEvent[] {
    const random = seededRandom(
        day.getFullYear() * 10000 + day.getMonth() * 100 + day.getDate(),
    );
    const weekend = day.getDay() === 0 || day.getDay() === 6;
    const count = Math.floor(random() * (weekend ? 1.5 : 4.5));
    return Array.from({ length: count }, (_, i) => {
        const start = new Date(day);
        start.setHours(
            8 + Math.floor(random() * 10),
            random() < 0.5 ? 0 : 30,
            0,
            0,
        );
        const end = new Date(
            start.getTime() + (1 + Math.floor(random() * 4)) * 30 * 60 * 1000,
        );
        return {
            id: `${day.toLocaleDateString("sv-SE")}-${i}`,
            title: MOCK_TITLES[Math.floor(random() * MOCK_TITLES.length)]!,
            start: start.toISOString(),
            end: end.toISOString(),
        };
    }).sort((a, b) => a.start.localeCompare(b.start));
}

async function fetchCalendarEvents(): Promise<CalendarEvent[]> {
    const today = new Date();
    const first = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const last = new Date(today.getFullYear(), today.getMonth() + 2, 0);
    const events: CalendarEvent[] = [];
    for (const day = first; day <= last; day.setDate(day.getDate() + 1)) {
        events.push(...mockEventsForDay(new Date(day)));
    }
    return events;
}

const cache = createCache({
    name: "calendar",
    cron: "*/15 * * * *",
    fetch: fetchCalendarEvents,
});

const calendarModule: AppModule = {
    name: "calendar",
    routes: {
        "/calendar": () => Response.json(cache.get() ?? []),
    },
    start: cache.start,
};

export { type CalendarEvent, calendarModule };
