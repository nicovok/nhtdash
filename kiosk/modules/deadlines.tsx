import type { FC } from "react";
import type { Deadline } from "@modules/deadlines";
import { useModuleData } from "@kiosk/hooks/use_module_data";

const REFRESH_MS = 15 * 60_000;
const HOUR_MS = 60 * 60_000;
const DAY_MS = 24 * HOUR_MS;

const TEAM_COLORS = [
    "bg-sky-500/15 text-sky-300",
    "bg-violet-500/15 text-violet-300",
    "bg-emerald-500/15 text-emerald-300",
    "bg-amber-500/15 text-amber-300",
    "bg-pink-500/15 text-pink-300",
    "bg-cyan-500/15 text-cyan-300",
];

function teamColor(team: string) {
    let hash = 0;
    for (const char of team) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
    return TEAM_COLORS[hash % TEAM_COLORS.length];
}

const relative = new Intl.RelativeTimeFormat("fr", { numeric: "auto" });

function timeLeft(due: Date, now: Date) {
    const diff = due.getTime() - now.getTime();
    if (diff < 0) return { text: "En retard", color: "text-red-400" };
    if (diff < DAY_MS)
        return {
            text: relative.format(
                Math.max(1, Math.round(diff / HOUR_MS)),
                "hour",
            ),
            color: "text-amber-300",
        };
    const startOfToday = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
    );
    const days = Math.round(
        (new Date(due.getFullYear(), due.getMonth(), due.getDate()).getTime() -
            startOfToday.getTime()) /
            DAY_MS,
    );
    return {
        text: relative.format(days, "day"),
        color: days <= 3 ? "text-white/80" : "text-white/50",
    };
}

const DeadlineRow: FC<{ deadline: Deadline; now: Date }> = ({
    deadline,
    now,
}) => {
    const due = new Date(deadline.due);
    const left = timeLeft(due, now);
    return (
        <li className="grid grid-cols-[4.5rem_9rem_1fr_auto] items-center gap-6 overflow-hidden rounded-xl bg-white/4 px-5">
            <div className="flex flex-col items-center leading-tight">
                <span className="text-3xl font-light tabular-nums">
                    {due.getDate()}
                </span>
                <span className="text-xs uppercase tracking-widest text-white/50">
                    {due.toLocaleDateString("fr-FR", { month: "short" })}
                </span>
            </div>
            <span
                className={`justify-self-start truncate rounded-full px-3 py-1 text-sm font-semibold ${teamColor(deadline.team)}`}
            >
                {deadline.team}
            </span>
            <div className="min-w-0">
                <div className="truncate text-2xl">{deadline.title}</div>
                <div className="text-sm text-white/50 capitalize">
                    {due.toLocaleDateString("fr-FR", { weekday: "long" })} ·{" "}
                    {due.toLocaleTimeString("fr-FR", {
                        hour: "2-digit",
                        minute: "2-digit",
                    })}
                </div>
            </div>
            <span
                className={`text-lg font-medium first-letter:uppercase ${left.color}`}
            >
                {left.text}
            </span>
        </li>
    );
};

const DeadlinesModule: FC = () => {
    const deadlines = useModuleData<Deadline[]>("deadlines", REFRESH_MS) ?? [];
    const now = new Date();

    return (
        <div className="flex h-full flex-col gap-4">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-white/50">
                Deadlines
            </h2>
            <ul className="grid min-h-0 flex-1 auto-rows-[0] grid-rows-[repeat(auto-fill,5rem)] gap-y-3 overflow-hidden">
                {deadlines.map((deadline) => (
                    <DeadlineRow
                        key={deadline.id}
                        deadline={deadline}
                        now={now}
                    />
                ))}
            </ul>
        </div>
    );
};

export { DeadlinesModule };
