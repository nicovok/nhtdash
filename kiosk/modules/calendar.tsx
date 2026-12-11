import type { FC } from "react";
import type { CalendarEvent } from "@modules/calendar";
import { useModuleData } from "@kiosk/hooks/use_module_data";

const REFRESH_MS = 15 * 60_000;
const MAX_EVENTS_PER_DAY = 3;
const WEEKDAYS = ["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."];

const dayKey = (date: Date) => date.toLocaleDateString("sv-SE");

function monthDays(today: Date) {
    const first = new Date(today.getFullYear(), today.getMonth(), 1);
    const last = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    const start = new Date(first);
    start.setDate(first.getDate() - ((first.getDay() + 6) % 7));
    const end = new Date(last);
    end.setDate(last.getDate() + ((7 - last.getDay()) % 7));

    const days: Date[] = [];
    for (const day = start; day <= end; day.setDate(day.getDate() + 1)) {
        days.push(new Date(day));
    }
    return days;
}

function groupByDay(events: CalendarEvent[]) {
    const byDay = new Map<string, CalendarEvent[]>();
    for (const event of events) {
        const key = dayKey(new Date(event.start));
        byDay.set(key, [...(byDay.get(key) ?? []), event]);
    }
    for (const list of byDay.values())
        list.sort((a, b) => a.start.localeCompare(b.start));
    return byDay;
}

const EventChip: FC<{ event: CalendarEvent; past: boolean }> = ({
    event,
    past,
}) => (
    <div
        className={`flex shrink-0 items-center gap-2 truncate rounded-md px-2 py-0.5 text-sm ${
            past ? "bg-white/3 text-white/40" : "bg-sky-400/10 text-white/90"
        }`}
    >
        <span
            className={`size-1.5 shrink-0 rounded-full ${past ? "bg-white/30" : "bg-sky-400"}`}
        />
        <span className="shrink-0 tabular-nums text-white/50">
            {new Date(event.start).toLocaleTimeString("fr-FR", {
                hour: "2-digit",
                minute: "2-digit",
            })}
        </span>
        <span className="truncate">{event.title}</span>
    </div>
);

const DayCell: FC<{ day: Date; today: Date; events: CalendarEvent[] }> = ({
    day,
    today,
    events,
}) => {
    const inMonth = day.getMonth() === today.getMonth();
    const isToday = dayKey(day) === dayKey(today);
    const past =
        day < new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const shown = events.slice(0, MAX_EVENTS_PER_DAY);
    const hidden = events.length - shown.length;

    return (
        <div
            className={`flex min-h-0 flex-col gap-1 overflow-hidden rounded-lg p-2 ${
                isToday
                    ? "bg-red-500/10 ring-1 ring-red-400/60"
                    : inMonth
                      ? "bg-white/4"
                      : "bg-transparent"
            } ${inMonth ? "" : "opacity-35"}`}
        >
            <span
                className={`flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold tabular-nums ${
                    isToday
                        ? "bg-red-500 text-white"
                        : past
                          ? "text-white/40"
                          : "text-white/80"
                }`}
            >
                {day.getDate()}
            </span>
            {shown.map((event) => (
                <EventChip key={event.id} event={event} past={past} />
            ))}
            {hidden > 0 && (
                <span className="px-2 text-xs text-white/50">
                    +{hidden} autres
                </span>
            )}
        </div>
    );
};

const CalendarModule: FC = () => {
    const events = useModuleData<CalendarEvent[]>("calendar", REFRESH_MS) ?? [];
    const today = new Date();
    const days = monthDays(today);
    const byDay = groupByDay(events);

    return (
        <div className="flex h-full flex-col gap-3">
            <h2 className="text-3xl font-light capitalize">
                {today.toLocaleDateString("fr-FR", {
                    month: "long",
                    year: "numeric",
                })}
            </h2>
            <div className="grid grid-cols-7 gap-2 text-center text-xs uppercase tracking-widest text-white/40">
                {WEEKDAYS.map((weekday) => (
                    <span key={weekday}>{weekday}</span>
                ))}
            </div>
            <div
                className="grid min-h-0 flex-1 grid-cols-7 gap-2"
                style={{
                    gridTemplateRows: `repeat(${days.length / 7}, minmax(0, 1fr))`,
                }}
            >
                {days.map((day) => (
                    <DayCell
                        key={dayKey(day)}
                        day={day}
                        today={today}
                        events={byDay.get(dayKey(day)) ?? []}
                    />
                ))}
            </div>
        </div>
    );
};

export { CalendarModule };
