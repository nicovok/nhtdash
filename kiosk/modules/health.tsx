import type { FC } from "react";
import type { HealthBucket, HealthGroup, HealthService } from "@modules/health";
import { AutoScroll } from "@kiosk/auto_scroll";
import { useModuleData } from "@kiosk/hooks/use_module_data";

const REFRESH_MS = 60_000;
const VISIBLE_ROWS = 10;

const ROW = "grid grid-cols-[11rem_10rem_5.5rem_1fr] items-center gap-4";
const BARS = "flex justify-end gap-[2px]";
const BAR = "relative max-w-2.5 flex-1";

function uptimeColor(uptime: number) {
    if (uptime >= 99) return "bg-emerald-500/15 text-emerald-400";
    if (uptime >= 95) return "bg-amber-500/15 text-amber-400";
    return "bg-red-500/15 text-red-400";
}

function bucketColor(bucket: HealthBucket) {
    if (bucket.total === 0) return "bg-white/10";
    const ratio = bucket.up / bucket.total;
    if (ratio === 1) return "bg-emerald-500";
    if (ratio >= 0.9) return "bg-amber-500";
    return "bg-red-500";
}

function formatDay(iso: string) {
    return new Date(iso).toLocaleDateString("fr-FR", {
        weekday: "short",
        day: "numeric",
    });
}

type Row = { project: string; firstInProject: boolean; service: HealthService };

const ServiceRow: FC<{ row: Row; index: number }> = ({ row, index }) => {
    const { project, firstInProject, service } = row;
    const divider =
        firstInProject && index > 0 ? "border-t border-white/10" : "";
    return (
        <li className={`${ROW} ${divider}`}>
            <span className="truncate text-lg font-semibold text-white">
                {firstInProject ? project : ""}
            </span>
            <span className="truncate text-xl text-white/70">
                {service.name}
            </span>
            <span
                className={`rounded-full py-1 text-center text-sm font-semibold tabular-nums ${uptimeColor(service.uptime)}`}
            >
                {service.uptime.toFixed(1)}%
            </span>
            <div className={`${BARS} h-8`}>
                {service.buckets.map((bucket) => (
                    <div
                        key={bucket.start}
                        className={`${BAR} rounded-full ${bucketColor(bucket)}`}
                    />
                ))}
            </div>
        </li>
    );
};

const TimeAxis: FC<{ buckets: HealthBucket[] }> = ({ buckets }) => {
    return (
        <div className={ROW}>
            <span />
            <span />
            <span />
            <div className={`${BARS} h-5`}>
                {buckets.map((bucket) => (
                    <div key={bucket.start} className={BAR}>
                        {new Date(bucket.start).getHours() === 0 && (
                            <span className="absolute top-0 left-0 whitespace-nowrap text-sm text-white/40">
                                {formatDay(bucket.start)}
                            </span>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

const HealthModule: FC = () => {
    const groups = useModuleData<HealthGroup[]>("health", REFRESH_MS) ?? [];

    const rows: Row[] = groups.flatMap((group) =>
        group.services.map((service, i) => ({
            project: group.name,
            firstInProject: i === 0,
            service,
        })),
    );

    return (
        <div className="flex h-full flex-col gap-3">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-white/50">
                Services
            </h2>
            <AutoScroll className="min-h-0 flex-1">
                <ul
                    className="grid h-full"
                    style={{ gridAutoRows: `${100 / VISIBLE_ROWS}%` }}
                >
                    {rows.map((row, index) => (
                        <ServiceRow
                            key={`${row.project}/${row.service.name}`}
                            row={row}
                            index={index}
                        />
                    ))}
                </ul>
            </AutoScroll>
            {rows[0] && <TimeAxis buckets={rows[0].service.buckets} />}
        </div>
    );
};

export { HealthModule };
